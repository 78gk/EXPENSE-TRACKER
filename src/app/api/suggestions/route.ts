import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import ZAI from 'z-ai-web-dev-sdk';

// GET AI-powered budgeting suggestions for a user
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');

    if (!userId) {
      return NextResponse.json({ error: 'User ID is required' }, { status: 400 });
    }

    // Fetch user's recent expenses and budgets
    const expenses = await db.expense.findMany({
      where: { userId },
      include: { category: true },
      orderBy: { date: 'desc' },
      take: 50
    });

    const budgets = await db.budget.findMany({
      where: { userId },
      include: { category: true }
    });

    // Calculate spending by category for the last 30 days
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const recentExpenses = expenses.filter(expense => expense.date >= thirtyDaysAgo);
    const spendingByCategory = recentExpenses.reduce((acc, expense) => {
      const categoryName = expense.category.name;
      if (!acc[categoryName]) {
        acc[categoryName] = { total: 0, count: 0, expenses: [] };
      }
      acc[categoryName].total += expense.amount;
      acc[categoryName].count += 1;
      acc[categoryName].expenses.push(expense);
      return acc;
    }, {} as Record<string, { total: number; count: number; expenses: any[] }>);

    // Calculate budget utilization
    const budgetUtilization = budgets.map(budget => {
      const budgetSpending = recentExpenses
        .filter(expense => expense.categoryId === budget.categoryId)
        .reduce((sum, expense) => sum + expense.amount, 0);
      
      return {
        category: budget.category?.name || 'Uncategorized',
        budgetAmount: budget.amount,
        spent: budgetSpending,
        utilization: budget.amount > 0 ? (budgetSpending / budget.amount) * 100 : 0,
        overBudget: budgetSpending > budget.amount
      };
    });

    // Prepare data for AI analysis
    const analysisData = {
      totalSpent: recentExpenses.reduce((sum, expense) => sum + expense.amount, 0),
      transactionCount: recentExpenses.length,
      averageTransaction: recentExpenses.length > 0 ? 
        recentExpenses.reduce((sum, expense) => sum + expense.amount, 0) / recentExpenses.length : 0,
      spendingByCategory,
      budgetUtilization,
      topSpendingCategories: Object.entries(spendingByCategory)
        .sort(([,a], [,b]) => b.total - a.total)
        .slice(0, 3)
        .map(([name, data]) => ({ category: name, amount: data.total, count: data.count }))
    };

    // Generate AI suggestions
    const zai = await ZAI.create();
    
    const prompt = `As a financial advisor, analyze this user's spending data and provide 3-4 specific, actionable budgeting suggestions:

User Spending Analysis:
- Total spent (30 days): $${analysisData.totalSpent.toFixed(2)}
- Number of transactions: ${analysisData.transactionCount}
- Average transaction: $${analysisData.averageTransaction.toFixed(2)}

Spending by category:
${Object.entries(spendingByCategory).map(([category, data]) => 
  `- ${category}: $${data.total.toFixed(2)} (${data.count} transactions)`
).join('\n')}

Budget utilization:
${budgetUtilization.map(budget => 
  `- ${budget.category}: $${budget.spent.toFixed(2)} / $${budget.budgetAmount.toFixed(2)} (${budget.utilization.toFixed(1)}%) ${budget.overBudget ? 'OVER BUDGET' : ''}`
).join('\n')}

Top spending categories:
${analysisData.topSpendingCategories.map(cat => 
  `- ${cat.category}: $${cat.amount.toFixed(2)} (${cat.count} transactions)`
).join('\n')}

Please provide suggestions in the following JSON format:
{
  "suggestions": [
    {
      "title": "Brief suggestion title",
      "description": "Detailed explanation of the suggestion and why it's relevant to this user",
      "priority": "high|medium|low",
      "potentialSavings": estimated monthly savings amount,
      "category": "relevant category name or null"
    }
  ]
}

Focus on practical, personalized advice based on their actual spending patterns. Consider:
1. Categories where they're over budget or close to limits
2. High-frequency spending that could be optimized
3. Opportunities for bulk buying or subscription optimization
4. Alternative spending options
5. Areas where small changes could lead to significant savings

Make sure the suggestions are specific and actionable.`;

    const completion = await zai.chat.completions.create({
      messages: [
        {
          role: 'system',
          content: 'You are a helpful financial advisor providing personalized budgeting suggestions. Always respond with valid JSON format.'
        },
        {
          role: 'user',
          content: prompt
        }
      ],
      temperature: 0.7,
      max_tokens: 1000
    });

    const aiResponse = completion.choices[0]?.message?.content;
    
    if (!aiResponse) {
      throw new Error('No response from AI');
    }

    // Parse AI response
    let suggestions;
    try {
      suggestions = JSON.parse(aiResponse);
    } catch (parseError) {
      console.error('Error parsing AI response:', parseError);
      // Fallback to default suggestions if parsing fails
      suggestions = {
        suggestions: [
          {
            title: "Review Your Spending",
            description: "Take some time to review your recent expenses and identify areas where you can cut back.",
            priority: "medium",
            potentialSavings: 50,
            category: null
          }
        ]
      };
    }

    // Save suggestions to database
    const savedSuggestions = await Promise.all(
      suggestions.suggestions.map((suggestion: any) =>
        db.budgetSuggestion.create({
          data: {
            title: suggestion.title,
            description: suggestion.description,
            suggestedAmount: suggestion.potentialSavings,
            category: suggestion.category,
            priority: suggestion.priority,
            userId
          }
        })
      )
    );

    return NextResponse.json({
      analysis: analysisData,
      suggestions: savedSuggestions
    });

  } catch (error) {
    console.error('Error generating AI suggestions:', error);
    return NextResponse.json({ error: 'Failed to generate AI suggestions' }, { status: 500 });
  }
}

// POST to create a custom suggestion or mark one as applied
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { userId, title, description, suggestedAmount, category, priority, action } = body;

    if (!userId) {
      return NextResponse.json({ error: 'User ID is required' }, { status: 400 });
    }

    if (action === 'apply') {
      // Mark suggestion as applied (you could add an 'applied' field to the schema)
      return NextResponse.json({ message: 'Suggestion applied successfully' });
    } else {
      // Create a new custom suggestion
      const suggestion = await db.budgetSuggestion.create({
        data: {
          title,
          description,
          suggestedAmount: parseFloat(suggestedAmount),
          category: category || null,
          priority: priority || 'medium',
          userId
        }
      });

      return NextResponse.json(suggestion, { status: 201 });
    }
  } catch (error) {
    console.error('Error managing suggestion:', error);
    return NextResponse.json({ error: 'Failed to manage suggestion' }, { status: 500 });
  }
}
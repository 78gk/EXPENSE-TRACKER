"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

interface ExpenseChartsProps {
  expenses: any[];
  budgets: any[];
}

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8', '#82CA9D', '#FFC658', '#FF7C7C'];

export function ExpenseCharts({ expenses, budgets }: ExpenseChartsProps) {
  // Process data for spending by category chart
  const spendingByCategory = expenses.reduce((acc, expense) => {
    const category = expense.category;
    if (!acc[category]) {
      acc[category] = 0;
    }
    acc[category] += expense.amount;
    return acc;
  }, {} as Record<string, number>);

  const categoryData = Object.entries(spendingByCategory).map(([category, amount]) => ({
    category,
    amount: parseFloat(amount.toFixed(2))
  }));

  // Process data for budget vs actual chart
  const budgetComparison = budgets.map(budget => ({
    category: budget.category,
    budget: budget.amount,
    actual: budget.spent || 0,
    remaining: budget.amount - (budget.spent || 0)
  }));

  // Process data for spending trend (last 7 days)
  const last7Days = Array.from({ length: 7 }, (_, i) => {
    const date = new Date();
    date.setDate(date.getDate() - (6 - i));
    return date.toISOString().split('T')[0];
  });

  const spendingTrend = last7Days.map(date => {
    const dayExpenses = expenses.filter(expense => 
      expense.date && expense.date.startsWith(date)
    );
    return {
      date: new Date(date).toLocaleDateString('en', { weekday: 'short' }),
      amount: dayExpenses.reduce((sum, expense) => sum + expense.amount, 0)
    };
  });

  // Pie chart data
  const pieData = categoryData.map((item, index) => ({
    name: item.category,
    value: item.amount,
    color: COLORS[index % COLORS.length]
  }));

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Spending by Category Bar Chart */}
      <Card>
        <CardHeader>
          <CardTitle>Spending by Category</CardTitle>
          <CardDescription>Your total spending breakdown</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-[300px] flex items-center justify-center">
            <div className="text-center">
              <div className="space-y-2">
                {categoryData.map((item, index) => (
                  <div key={item.category} className="flex items-center justify-between p-2 border rounded">
                    <span className="text-sm font-medium">{item.category}</span>
                    <span className="text-sm font-bold">${item.amount.toFixed(2)}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Spending Trend */}
      <Card>
        <CardHeader>
          <CardTitle>7-Day Spending Trend</CardTitle>
          <CardDescription>Your daily spending pattern</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-[300px] flex items-center justify-center">
            <div className="text-center">
              <div className="space-y-2">
                {spendingTrend.map((day, index) => (
                  <div key={index} className="flex items-center justify-between p-2 border rounded">
                    <span className="text-sm">{day.date}</span>
                    <span className="text-sm font-bold">${day.amount.toFixed(2)}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Budget vs Actual Comparison */}
      <Card>
        <CardHeader>
          <CardTitle>Budget vs Actual</CardTitle>
          <CardDescription>How you're tracking against your budgets</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-[300px] flex items-center justify-center">
            <div className="text-center">
              <div className="space-y-2">
                {budgetComparison.map((budget, index) => (
                  <div key={budget.category} className="border rounded p-3">
                    <div className="flex justify-between items-center mb-2">
                      <span className="font-medium">{budget.category}</span>
                    </div>
                    <div className="space-y-1">
                      <div className="flex justify-between text-sm">
                        <span>Budget:</span>
                        <span className="font-medium">${budget.budget.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span>Actual:</span>
                        <span className="font-medium">${budget.actual.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span>Remaining:</span>
                        <span className={`font-medium ${budget.remaining >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                          ${budget.remaining.toFixed(2)}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Spending Distribution */}
      <Card>
        <CardHeader>
          <CardTitle>Spending Distribution</CardTitle>
          <CardDescription>Where your money goes</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-[300px] flex items-center justify-center">
            <div className="text-center">
              <div className="space-y-2">
                {pieData.map((item, index) => (
                  <div key={item.name} className="flex items-center gap-3 p-2 border rounded">
                    <div 
                      className="w-4 h-4 rounded-full" 
                      style={{ backgroundColor: item.color }}
                    />
                    <div className="flex-1 text-left">
                      <div className="text-sm font-medium">{item.name}</div>
                      <div className="text-xs text-muted-foreground">${item.value.toFixed(2)}</div>
                    </div>
                    <div className="text-sm text-muted-foreground">
                      {((item.value / pieData.reduce((sum, p) => sum + p.value, 0)) * 100).toFixed(1)}%
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

interface AnalyticsSummaryProps {
  expenses: any[];
  budgets: any[];
}

export function AnalyticsSummary({ expenses, budgets }: AnalyticsSummaryProps) {
  const totalExpenses = expenses.reduce((sum, expense) => sum + expense.amount, 0);
  const averageExpense = expenses.length > 0 ? totalExpenses / expenses.length : 0;
  const totalBudget = budgets.reduce((sum, budget) => sum + budget.amount, 0);
  const totalSpent = budgets.reduce((sum, budget) => sum + (budget.spent || 0), 0);
  
  // Find top spending category
  const spendingByCategory = expenses.reduce((acc, expense) => {
    const category = expense.category;
    if (!acc[category]) {
      acc[category] = 0;
    }
    acc[category] += expense.amount;
    return acc;
  }, {} as Record<string, number>);

  const topCategory = Object.entries(spendingByCategory)
    .sort(([,a], [,b]) => b - a)[0];

  // Calculate budget health
  const overBudgetCategories = budgets.filter(budget => (budget.spent || 0) > budget.amount).length;
  const budgetHealth = budgets.length > 0 ? ((budgets.length - overBudgetCategories) / budgets.length) * 100 : 100;

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Total Expenses</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">${totalExpenses.toFixed(2)}</div>
          <p className="text-xs text-muted-foreground">
            Avg: ${averageExpense.toFixed(2)} per transaction
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Top Category</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{topCategory?.[0] || 'N/A'}</div>
          <p className="text-xs text-muted-foreground">
            ${topCategory?.[1]?.toFixed(2) || '0'} spent
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Budget Utilization</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{budgetHealth.toFixed(0)}%</div>
          <p className="text-xs text-muted-foreground">
            {overBudgetCategories} categories over budget
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Total Budget</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">${totalBudget.toFixed(2)}</div>
          <p className="text-xs text-muted-foreground">
            ${totalSpent.toFixed(2)} spent (${(totalBudget - totalSpent).toFixed(2)} left)
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
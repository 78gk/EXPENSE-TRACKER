"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

interface SimpleAnalyticsProps {
  expenses: any[];
  budgets: any[];
}

export function SimpleAnalytics({ expenses, budgets }: SimpleAnalyticsProps) {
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

export function SimpleExpenseList({ expenses }: { expenses: any[] }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Recent Expenses</CardTitle>
        <CardDescription>Your latest transactions</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {expenses.slice(0, 5).map((expense) => (
            <div key={expense.id} className="flex items-center justify-between">
              <div className="space-y-1">
                <p className="text-sm font-medium leading-none">
                  {expense.description}
                </p>
                <p className="text-sm text-muted-foreground">
                  {expense.category} • {expense.date}
                </p>
              </div>
              <div className="font-medium">
                ${expense.amount.toFixed(2)}
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

export function SimpleBudgetOverview({ budgets }: { budgets: any[] }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Budget Overview</CardTitle>
        <CardDescription>Spending by category</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {budgets.map((budget) => {
            const percentage = budget.amount > 0 ? Math.round(((budget.spent || 0) / budget.amount) * 100) : 0;
            const remaining = budget.amount - (budget.spent || 0);
            const isOverBudget = remaining < 0;
            const isNearLimit = percentage >= 75 && percentage < 100;
            
            return (
              <div key={budget.category} className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-medium">{budget.category}</span>
                  <span className="text-muted-foreground">
                    ${(budget.spent || 0).toFixed(2)} / ${budget.amount.toFixed(2)}
                  </span>
                </div>
                <div className="w-full bg-secondary rounded-full h-2">
                  <div 
                    className={`h-2 rounded-full transition-all duration-300 ${
                      isOverBudget ? 'bg-red-500' : 
                      isNearLimit ? 'bg-yellow-500' : 'bg-green-500'
                    }`}
                    style={{ width: `${Math.min(percentage, 100)}%` }}
                  />
                </div>
                <div className="flex justify-between text-xs text-muted-foreground">
                  <span>{percentage}% used</span>
                  <span>${remaining.toFixed(2)} left</span>
                </div>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
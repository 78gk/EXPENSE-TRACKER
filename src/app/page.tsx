"use client";

import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Plus, TrendingUp, TrendingDown, DollarSign, Target, Lightbulb } from "lucide-react";

export default function ExpenseTracker() {
  const [totalExpenses, setTotalExpenses] = useState(2456.78);
  const [monthlyBudget, setMonthlyBudget] = useState(3000);
  const [recentExpenses, setRecentExpenses] = useState([
    { id: 1, description: "Grocery Shopping", amount: 127.43, category: "Food", date: "2024-01-15" },
    { id: 2, description: "Gas Station", amount: 65.00, category: "Transportation", date: "2024-01-14" },
    { id: 3, description: "Netflix Subscription", amount: 15.99, category: "Entertainment", date: "2024-01-13" },
    { id: 4, description: "Restaurant Dinner", amount: 89.50, category: "Food", date: "2024-01-12" },
    { id: 5, description: "Electric Bill", amount: 142.30, category: "Utilities", date: "2024-01-10" },
  ]);

  const [budgets, setBudgets] = useState([
    { id: 1, category: "Food", amount: 600, spent: 425, percentage: 71, period: "monthly" },
    { id: 2, category: "Transportation", amount: 200, spent: 180, percentage: 90, period: "monthly" },
    { id: 3, category: "Entertainment", amount: 150, spent: 85, percentage: 57, period: "monthly" },
    { id: 4, category: "Utilities", amount: 300, spent: 280, percentage: 93, period: "monthly" },
  ]);

  const [suggestions, setSuggestions] = useState([
    { 
      id: 1,
      title: "Reduce Entertainment Spending", 
      description: "You're close to your entertainment budget. Consider free alternatives this month.",
      priority: "medium",
      potentialSavings: 65
    },
    { 
      id: 2,
      title: "Optimize Transportation Costs", 
      description: "Your transportation spending is high. Try carpooling or public transit to save $40-60 monthly.",
      priority: "high",
      potentialSavings: 50
    },
    { 
      id: 3,
      title: "Bulk Buying Opportunity", 
      description: "Based on your grocery patterns, bulk buying could save you 15-20% on food expenses.",
      priority: "low",
      potentialSavings: 85
    },
  ]);

  const budgetPercentage = (totalExpenses / monthlyBudget) * 100;

  const handleAddExpense = (newExpense: any) => {
    setRecentExpenses(prev => [newExpense, ...prev.slice(0, 4)]);
    setTotalExpenses(prev => prev + newExpense.amount);
    
    // Update budget for the category if it exists
    setBudgets(prev => prev.map(budget => {
      if (budget.category === newExpense.category) {
        const newSpent = (budget.spent || 0) + newExpense.amount;
        return {
          ...budget,
          spent: newSpent,
          percentage: Math.round((newSpent / budget.amount) * 100)
        };
      }
      return budget;
    }));
  };

  const handleAddBudget = (newBudget: any) => {
    setBudgets(prev => [...prev, { ...newBudget, spent: 0, percentage: 0 }]);
  };

  const handleEditExpense = (updatedExpense: any) => {
    setRecentExpenses(prev => prev.map(expense => 
      expense.id === updatedExpense.id ? updatedExpense : expense
    ));
  };

  const handleDeleteExpense = (expenseId: string) => {
    const expenseToDelete = recentExpenses.find(e => e.id === expenseId);
    if (expenseToDelete) {
      // Remove from recent expenses
      setRecentExpenses(prev => prev.filter(expense => expense.id !== expenseId));
      
      // Update total expenses
      setTotalExpenses(prev => prev - expenseToDelete.amount);
      
      // Update budget for the category if it exists
      setBudgets(prev => prev.map(budget => {
        if (budget.category === expenseToDelete.category) {
          const newSpent = Math.max(0, (budget.spent || 0) - expenseToDelete.amount);
          return {
            ...budget,
            spent: newSpent,
            percentage: Math.round((newSpent / budget.amount) * 100)
          };
        }
        return budget;
      }));
    }
  };

  return (
    <div className="min-h-screen bg-background p-4 md:p-6 lg:p-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Expense Tracker</h1>
            <p className="text-muted-foreground">Manage your finances with smart budgeting suggestions</p>
          </div>
          <Button className="gap-2">
            <Plus className="h-4 w-4" />
            Add Expense
          </Button>
        </div>

        {/* Overview Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Expenses</CardTitle>
              <TrendingDown className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">${totalExpenses.toFixed(2)}</div>
              <p className="text-xs text-muted-foreground">+12% from last month</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Monthly Budget</CardTitle>
              <Target className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">${monthlyBudget.toFixed(2)}</div>
              <div className="w-full bg-secondary rounded-full h-2 mt-2">
                <div 
                  className="bg-primary h-2 rounded-full transition-all duration-300" 
                  style={{ width: `${Math.min(budgetPercentage, 100)}%` }}
                />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Remaining Budget</CardTitle>
              <DollarSign className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">
                ${(monthlyBudget - totalExpenses).toFixed(2)}
              </div>
              <p className="text-xs text-muted-foreground">{(100 - budgetPercentage).toFixed(1)}% available</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Potential Savings</CardTitle>
              <Lightbulb className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-yellow-600">
                ${suggestions.reduce((sum, s) => sum + s.potentialSavings, 0).toFixed(2)}
              </div>
              <p className="text-xs text-muted-foreground">From AI suggestions</p>
            </CardContent>
          </Card>
        </div>

        {/* Main Content */}
        <Tabs defaultValue="overview" className="space-y-4">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="expenses">Expenses</TabsTrigger>
            <TabsTrigger value="budgets">Budgets</TabsTrigger>
            <TabsTrigger value="suggestions">AI Suggestions</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-4">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Recent Expenses */}
              <Card>
                <CardHeader>
                  <CardTitle className="leading-none font-semibold">Recent Expenses</CardTitle>
                  <CardDescription>Your latest transactions</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {recentExpenses.map((expense) => (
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

              {/* Budget Overview */}
              <Card>
                <CardHeader>
                  <CardTitle className="leading-none font-semibold">Budget Overview</CardTitle>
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
            </div>
          </TabsContent>

          <TabsContent value="expenses" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>All Expenses</CardTitle>
                <CardDescription>Complete list of your expenses</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {recentExpenses.map((expense) => (
                    <div key={expense.id} className="flex items-center justify-between p-4 border rounded">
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
          </TabsContent>

          <TabsContent value="budgets">
            <Card>
              <CardHeader>
                <CardTitle>Budget Management</CardTitle>
                <CardDescription>Set and track your budgets</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {budgets.map((budget) => (
                    <div key={budget.category} className="p-4 border rounded">
                      <div className="flex justify-between items-center mb-2">
                        <span className="font-medium">{budget.category}</span>
                        <Badge variant="outline">{budget.period}</Badge>
                      </div>
                      <div className="space-y-2">
                        <div className="flex justify-between text-sm">
                          <span>Budget:</span>
                          <span className="font-medium">${budget.amount.toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span>Spent:</span>
                          <span className="font-medium">${(budget.spent || 0).toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span>Remaining:</span>
                          <span className="font-medium">${(budget.amount - (budget.spent || 0)).toFixed(2)}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="suggestions">
            <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4">
              {suggestions.map((suggestion) => (
                <Card key={suggestion.id} className="relative">
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-lg">{suggestion.title}</CardTitle>
                      <Badge variant={
                        suggestion.priority === 'high' ? 'destructive' : 
                        suggestion.priority === 'medium' ? 'default' : 'secondary'
                      }>
                        {suggestion.priority}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground mb-4">
                      {suggestion.description}
                    </p>
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium text-green-600">
                        Save ${suggestion.potentialSavings}/month
                      </span>
                      <Button size="sm" variant="outline">
                        Apply Tip
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
"use client";

import { useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Settings, Plus, Edit, Trash2 } from "lucide-react";

interface BudgetFormProps {
  onSubmit?: (budget: any) => void;
  trigger?: React.ReactNode;
  initialData?: any;
}

const categories = [
  { name: "Food", icon: "🍔" },
  { name: "Transportation", icon: "🚗" },
  { name: "Entertainment", icon: "🎬" },
  { name: "Utilities", icon: "💡" },
  { name: "Healthcare", icon: "🏥" },
  { name: "Shopping", icon: "🛍️" },
  { name: "Education", icon: "📚" },
  { name: "Travel", icon: "✈️" },
  { name: "Other", icon: "📝" },
];

const periods = [
  { value: "monthly", label: "Monthly" },
  { value: "weekly", label: "Weekly" },
  { value: "yearly", label: "Yearly" },
];

export function BudgetForm({ onSubmit, trigger, initialData }: BudgetFormProps) {
  const [open, setOpen] = useState(false);
  const [formData, setFormData] = useState({
    category: "",
    amount: "",
    period: "monthly",
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const budget = {
      ...formData,
      amount: parseFloat(formData.amount),
      id: initialData?.id || Date.now().toString(),
      spent: initialData?.spent || 0,
    };

    onSubmit?.(budget);
    setOpen(false);
    
    // Reset form
    setFormData({
      category: "",
      amount: "",
      period: "monthly",
    });
  };

  const handleInputChange = (field: string, value: any) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {trigger || (
          <Button variant="outline" size="sm">
            <Plus className="h-4 w-4 mr-2" />
            Add Budget
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>{initialData ? "Edit Budget" : "Create New Budget"}</DialogTitle>
          <DialogDescription>
            {initialData ? "Update your budget settings" : "Set a budget for a specific category"}
          </DialogDescription>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="category">Category</Label>
            <Select 
              value={formData.category} 
              onValueChange={(value) => handleInputChange("category", value)}
              required
            >
              <SelectTrigger>
                <SelectValue placeholder="Select category" />
              </SelectTrigger>
              <SelectContent>
                {categories.map((category) => (
                  <SelectItem key={category.name} value={category.name}>
                    <div className="flex items-center gap-2">
                      <span>{category.icon}</span>
                      <span>{category.name}</span>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="amount">Budget Amount ($)</Label>
            <Input
              id="amount"
              type="number"
              step="0.01"
              placeholder="0.00"
              value={formData.amount}
              onChange={(e) => handleInputChange("amount", e.target.value)}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="period">Period</Label>
            <Select 
              value={formData.period} 
              onValueChange={(value) => handleInputChange("period", value)}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {periods.map((period) => (
                  <SelectItem key={period.value} value={period.value}>
                    {period.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex justify-end gap-2 pt-4">
            <Button 
              type="button" 
              variant="outline" 
              onClick={() => setOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit">
              {initialData ? "Update Budget" : "Create Budget"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

interface BudgetCardProps {
  budget: any;
  onEdit?: (budget: any) => void;
  onDelete?: (id: string) => void;
}

export function BudgetCard({ budget, onEdit, onDelete }: BudgetCardProps) {
  const percentage = Math.round((budget.spent / budget.amount) * 100);
  const remaining = budget.amount - budget.spent;
  const isOverBudget = remaining < 0;
  const isNearLimit = percentage >= 75 && percentage < 100;

  const categoryInfo = categories.find(c => c.name === budget.category);

  return (
    <Card className="relative">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-2xl">{categoryInfo?.icon || "📝"}</span>
            <div>
              <CardTitle className="text-lg">{budget.category}</CardTitle>
              <CardDescription>{budget.period}</CardDescription>
            </div>
          </div>
          <div className="flex gap-1">
            <Button 
              variant="ghost" 
              size="sm"
              onClick={() => onEdit?.(budget)}
            >
              <Edit className="h-4 w-4" />
            </Button>
            <Button 
              variant="ghost" 
              size="sm"
              onClick={() => onDelete?.(budget.id)}
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </CardHeader>
      
      <CardContent>
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <span className="text-sm text-muted-foreground">Spent</span>
            <span className="font-semibold">${budget.spent.toFixed(2)}</span>
          </div>
          
          <div className="flex justify-between items-center">
            <span className="text-sm text-muted-foreground">Budget</span>
            <span className="font-semibold">${budget.amount.toFixed(2)}</span>
          </div>

          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span>Progress</span>
              <span className={isOverBudget ? "text-red-600" : isNearLimit ? "text-yellow-600" : "text-green-600"}>
                {percentage}% {isOverBudget ? "over" : "used"}
              </span>
            </div>
            <Progress 
              value={Math.min(percentage, 100)} 
              className="h-2"
              indicatorClassName={
                isOverBudget ? "bg-red-500" : 
                isNearLimit ? "bg-yellow-500" : "bg-green-500"
              }
            />
          </div>

          <div className="flex justify-between items-center pt-2 border-t">
            <span className="text-sm text-muted-foreground">Remaining</span>
            <Badge 
              variant={isOverBudget ? "destructive" : isNearLimit ? "secondary" : "default"}
            >
              ${Math.abs(remaining).toFixed(2)} {isOverBudget ? "over" : "left"}
            </Badge>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

interface BudgetManagerProps {
  budgets: any[];
  onAddBudget?: (budget: any) => void;
  onUpdateBudget?: (budget: any) => void;
  onDeleteBudget?: (id: string) => void;
}

export function BudgetManager({ 
  budgets, 
  onAddBudget, 
  onUpdateBudget, 
  onDeleteBudget 
}: BudgetManagerProps) {
  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <div>
          <h3 className="text-lg font-semibold">Budget Management</h3>
          <p className="text-sm text-muted-foreground">
            Set and track your spending limits
          </p>
        </div>
        <BudgetForm onSubmit={onAddBudget} />
      </div>

      {budgets.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-8">
            <Settings className="h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold mb-2">No budgets set</h3>
            <p className="text-sm text-muted-foreground text-center mb-4">
              Create your first budget to start tracking your spending
            </p>
            <BudgetForm 
              onSubmit={onAddBudget}
              trigger={
                <Button>
                  <Plus className="h-4 w-4 mr-2" />
                  Create Budget
                </Button>
              }
            />
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {budgets.map((budget) => (
            <BudgetCard
              key={budget.id}
              budget={budget}
              onEdit={onUpdateBudget}
              onDelete={onDeleteBudget}
            />
          ))}
        </div>
      )}
    </div>
  );
}
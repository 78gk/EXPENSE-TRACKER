import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

// PUT update a budget
export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const body = await request.json();
    const { amount, period, startDate, endDate, categoryId } = body;
    const budgetId = params.id;

    if (!budgetId) {
      return NextResponse.json({ error: 'Budget ID is required' }, { status: 400 });
    }

    // Check if budget exists
    const existingBudget = await db.budget.findUnique({
      where: { id: budgetId }
    });

    if (!existingBudget) {
      return NextResponse.json({ error: 'Budget not found' }, { status: 404 });
    }

    // If categoryId is provided and different, verify it exists
    if (categoryId && categoryId !== existingBudget.categoryId) {
      const category = await db.category.findUnique({
        where: { id: categoryId }
      });

      if (!category) {
        return NextResponse.json({ error: 'Category not found' }, { status: 404 });
      }
    }

    const updateData: any = {};
    if (amount !== undefined) updateData.amount = parseFloat(amount);
    if (period !== undefined) updateData.period = period;
    if (startDate !== undefined) updateData.startDate = new Date(startDate);
    if (endDate !== undefined) updateData.endDate = new Date(endDate);
    if (categoryId !== undefined) updateData.categoryId = categoryId;

    const budget = await db.budget.update({
      where: { id: budgetId },
      data: updateData,
      include: {
        category: {
          select: {
            id: true,
            name: true,
            color: true,
            icon: true
          }
        },
        user: {
          select: {
            id: true,
            name: true,
            email: true
          }
        }
      }
    });

    // Calculate spent amount
    const spent = await db.expense.aggregate({
      where: {
        userId: budget.userId,
        categoryId: budget.categoryId,
        date: {
          gte: budget.startDate,
          lte: budget.endDate
        }
      },
      _sum: {
        amount: true
      }
    });

    const budgetWithSpent = {
      ...budget,
      spent: spent._sum.amount || 0,
      percentage: budget.amount > 0 ? Math.round(((spent._sum.amount || 0) / budget.amount) * 100) : 0
    };

    return NextResponse.json(budgetWithSpent);
  } catch (error) {
    console.error('Error updating budget:', error);
    return NextResponse.json({ error: 'Failed to update budget' }, { status: 500 });
  }
}

// DELETE a budget
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const budgetId = params.id;

    if (!budgetId) {
      return NextResponse.json({ error: 'Budget ID is required' }, { status: 400 });
    }

    // Check if budget exists
    const existingBudget = await db.budget.findUnique({
      where: { id: budgetId }
    });

    if (!existingBudget) {
      return NextResponse.json({ error: 'Budget not found' }, { status: 404 });
    }

    await db.budget.delete({
      where: { id: budgetId }
    });

    return NextResponse.json({ message: 'Budget deleted successfully' });
  } catch (error) {
    console.error('Error deleting budget:', error);
    return NextResponse.json({ error: 'Failed to delete budget' }, { status: 500 });
  }
}
import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

// GET all budgets for a user
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');
    const categoryId = searchParams.get('categoryId');
    const period = searchParams.get('period');

    if (!userId) {
      return NextResponse.json({ error: 'User ID is required' }, { status: 400 });
    }

    const where: any = { userId };
    if (categoryId) {
      where.categoryId = categoryId;
    }
    if (period) {
      where.period = period;
    }

    const budgets = await db.budget.findMany({
      where,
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
      },
      orderBy: {
        createdAt: 'desc'
      }
    });

    // Calculate spent amount for each budget
    const budgetsWithSpent = await Promise.all(
      budgets.map(async (budget) => {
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

        return {
          ...budget,
          spent: spent._sum.amount || 0,
          percentage: budget.amount > 0 ? Math.round(((spent._sum.amount || 0) / budget.amount) * 100) : 0
        };
      })
    );

    return NextResponse.json(budgetsWithSpent);
  } catch (error) {
    console.error('Error fetching budgets:', error);
    return NextResponse.json({ error: 'Failed to fetch budgets' }, { status: 500 });
  }
}

// POST create a new budget
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { amount, period, startDate, endDate, userId, categoryId } = body;

    if (!amount || !period || !startDate || !endDate || !userId) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    // Verify user exists
    const user = await db.user.findUnique({
      where: { id: userId }
    });

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    // If categoryId is provided, verify it exists
    if (categoryId) {
      const category = await db.category.findUnique({
        where: { id: categoryId }
      });

      if (!category) {
        return NextResponse.json({ error: 'Category not found' }, { status: 404 });
      }
    }

    const budget = await db.budget.create({
      data: {
        amount: parseFloat(amount),
        period,
        startDate: new Date(startDate),
        endDate: new Date(endDate),
        userId,
        categoryId: categoryId || null
      },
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

    // Calculate initial spent amount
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

    return NextResponse.json(budgetWithSpent, { status: 201 });
  } catch (error) {
    console.error('Error creating budget:', error);
    return NextResponse.json({ error: 'Failed to create budget' }, { status: 500 });
  }
}
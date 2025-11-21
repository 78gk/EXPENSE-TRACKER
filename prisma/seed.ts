import { db } from '@/lib/db';

const categories = [
  { name: 'Food', description: 'Groceries, restaurants, and dining', icon: '🍔', color: '#FF6B6B' },
  { name: 'Transportation', description: 'Gas, public transport, and travel', icon: '🚗', color: '#4ECDC4' },
  { name: 'Entertainment', description: 'Movies, games, and leisure activities', icon: '🎬', color: '#45B7D1' },
  { name: 'Utilities', description: 'Electricity, water, internet, and phone bills', icon: '💡', color: '#96CEB4' },
  { name: 'Healthcare', description: 'Medical expenses and pharmacy', icon: '🏥', color: '#FECA57' },
  { name: 'Shopping', description: 'Clothing, electronics, and personal items', icon: '🛍️', color: '#FF9FF3' },
  { name: 'Education', description: 'Books, courses, and learning materials', icon: '📚', color: '#54A0FF' },
  { name: 'Travel', description: 'Vacations and business trips', icon: '✈️', color: '#48DBFB' },
  { name: 'Other', description: 'Miscellaneous expenses', icon: '📝', color: '#C8D6E5' },
];

async function seed() {
  try {
    console.log('🌱 Starting database seed...');

    // Create a default user
    const defaultUser = await db.user.upsert({
      where: { email: 'demo@example.com' },
      update: {},
      create: {
        email: 'demo@example.com',
        name: 'Demo User',
      },
    });

    console.log('✅ Created default user:', defaultUser.email);

    // Create categories
    for (const category of categories) {
      await db.category.upsert({
        where: { name: category.name },
        update: {},
        create: category,
      });
    }

    console.log('✅ Created categories');

    // Get the created categories
    const createdCategories = await db.category.findMany();
    
    // Create some sample expenses
    const sampleExpenses = [
      { description: 'Grocery Shopping', amount: 127.43, categoryName: 'Food' },
      { description: 'Gas Station', amount: 65.00, categoryName: 'Transportation' },
      { description: 'Netflix Subscription', amount: 15.99, categoryName: 'Entertainment' },
      { description: 'Restaurant Dinner', amount: 89.50, categoryName: 'Food' },
      { description: 'Electric Bill', amount: 142.30, categoryName: 'Utilities' },
    ];

    for (const expense of sampleExpenses) {
      const category = createdCategories.find(c => c.name === expense.categoryName);
      if (category) {
        await db.expense.create({
          data: {
            description: expense.description,
            amount: expense.amount,
            date: new Date(),
            userId: defaultUser.id,
            categoryId: category.id,
          },
        });
      }
    }

    console.log('✅ Created sample expenses');

    // Create some sample budgets
    const sampleBudgets = [
      { amount: 600, categoryName: 'Food', period: 'monthly' },
      { amount: 200, categoryName: 'Transportation', period: 'monthly' },
      { amount: 150, categoryName: 'Entertainment', period: 'monthly' },
      { amount: 300, categoryName: 'Utilities', period: 'monthly' },
    ];

    const startDate = new Date();
    const endDate = new Date();
    endDate.setMonth(endDate.getMonth() + 1);

    for (const budget of sampleBudgets) {
      const category = createdCategories.find(c => c.name === budget.categoryName);
      if (category) {
        await db.budget.create({
          data: {
            amount: budget.amount,
            period: budget.period,
            startDate,
            endDate,
            userId: defaultUser.id,
            categoryId: category.id,
          },
        });
      }
    }

    console.log('✅ Created sample budgets');

    console.log('🎉 Database seed completed successfully!');
  } catch (error) {
    console.error('❌ Error seeding database:', error);
    throw error;
  } finally {
    await db.$disconnect();
  }
}

// Run the seed function
seed().catch(console.error);
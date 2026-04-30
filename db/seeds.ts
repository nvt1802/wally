import { getDb } from './client';
import { Account, Category } from '../types';
import { AchievementService } from '../services/AchievementService';

const DEFAULT_CATEGORIES: Omit<Category, 'createdAt'>[] = [
  // ... existing categories ...
  { id: 'exp-1', name: 'Ăn uống', type: 'expense', icon: 'Utensils', color: '#FF6B6B', isDefault: true },
  { id: 'exp-2', name: 'Di chuyển', type: 'expense', icon: 'Car', color: '#4D96FF', isDefault: true },
  { id: 'exp-3', name: 'Mua sắm', type: 'expense', icon: 'ShoppingBag', color: '#FFD93D', isDefault: true },
  { id: 'exp-4', name: 'Nhà cửa', type: 'expense', icon: 'Home', color: '#6BCB77', isDefault: true },
  { id: 'exp-5', name: 'Giải trí', type: 'expense', icon: 'Film', color: '#9D4EDD', isDefault: true },
  { id: 'exp-6', name: 'Khác', type: 'expense', icon: 'MoreHorizontal', color: '#6C757D', isDefault: true },
  { id: 'inc-1', name: 'Lương', type: 'income', icon: 'Wallet', color: '#2ECC71', isDefault: true },
  { id: 'inc-2', name: 'Thưởng', type: 'income', icon: 'Trophy', color: '#F1C40F', isDefault: true },
  { id: 'inc-3', name: 'Đầu tư', type: 'income', icon: 'TrendingUp', color: '#3498DB', isDefault: true },
  { id: 'inc-4', name: 'Quà tặng', type: 'income', icon: 'Gift', color: '#E67E22', isDefault: true },
  { id: 'inc-5', name: 'Khác', type: 'income', icon: 'PlusCircle', color: '#95A5A6', isDefault: true },
];

const DEFAULT_ACCOUNTS: Omit<Account, 'createdAt' | 'updatedAt' | 'currentBalance'>[] = [];

export const seedData = async () => {
  const db = await getDb();
  const now = new Date().toISOString();

  // Seed Categories
  const existingCats = await db.getAllAsync('SELECT COUNT(*) as count FROM categories');
  // @ts-ignore
  if (existingCats[0].count === 0) {
    console.log('Seeding default categories...');
    for (const cat of DEFAULT_CATEGORIES) {
      await db.runAsync(
        `INSERT INTO categories (id, name, type, icon, color, is_default, created_at, updated_at) 
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [cat.id, cat.name, cat.type, cat.icon, cat.color, 1, now, now]
      );
    }
  }

  // Seed Accounts
  const existingAccs = await db.getAllAsync('SELECT COUNT(*) as count FROM accounts');
  // @ts-ignore
  if (existingAccs[0].count === 0) {
    console.log('Seeding default accounts...');
    for (const acc of DEFAULT_ACCOUNTS) {
      await db.runAsync(
        `INSERT INTO accounts (id, name, type, initial_balance, current_balance, currency, color, icon, created_at, updated_at) 
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [acc.id, acc.name, acc.type, acc.initialBalance, acc.initialBalance, acc.currency, acc.color, acc.icon, now, now]
      );
    }
  }
  
  // Seed Achievements
  console.log('Seeding default achievements...');
  await AchievementService.initDefaultAchievements();
  
  console.log('Seeding complete');
};

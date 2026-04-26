import { create } from 'zustand';
import { Category } from '../types';
import { getDb } from '../db/client';

interface CategoryState {
  categories: Category[];
  isLoading: boolean;
  fetchCategories: () => Promise<void>;
  getCategoryById: (id: string) => Category | undefined;
}

export const useCategoryStore = create<CategoryState>((set, get) => ({
  categories: [],
  isLoading: false,
  fetchCategories: async () => {
    set({ isLoading: true });
    try {
      const db = await getDb();
      const result = await db.getAllAsync<Category>('SELECT * FROM categories ORDER BY name ASC');
      set({ categories: result });
    } catch (error) {
      console.error('Failed to fetch categories:', error);
    } finally {
      set({ isLoading: false });
    }
  },
  getCategoryById: (id: string) => {
    return get().categories.find(c => c.id === id);
  },
}));

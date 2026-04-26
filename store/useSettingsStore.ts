import { create } from 'zustand';
import { getDb } from '@/db/client';

interface SettingsState {
  goldPrice: number;
  isLoading: boolean;
  fetchSettings: () => Promise<void>;
  updateGoldPrice: (price: number) => Promise<void>;
}

export const useSettingsStore = create<SettingsState>((set) => ({
  goldPrice: 0,
  isLoading: false,

  fetchSettings: async () => {
    set({ isLoading: true });
    try {
      const db = await getDb();
      const result = await db.getFirstAsync<{ value: string }>('SELECT value FROM settings WHERE key = ?', ['goldPrice']);
      if (result) {
        set({ goldPrice: parseFloat(result.value) || 0 });
      }
    } catch (error) {
      console.error('Fetch settings error:', error);
    } finally {
      set({ isLoading: false });
    }
  },

  updateGoldPrice: async (price: number) => {
    try {
      const db = await getDb();
      await db.runAsync(
        'INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)',
        ['goldPrice', price.toString()]
      );
      set({ goldPrice: price });
    } catch (error) {
      console.error('Update gold price error:', error);
      throw error;
    }
  },
}));

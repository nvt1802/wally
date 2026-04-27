import { create } from 'zustand';
import { getDb } from '@/db/client';

interface SettingsState {
  goldPrice: number;
  appTheme: string;
  isLoading: boolean;
  fetchSettings: () => Promise<void>;
  updateGoldPrice: (price: number) => Promise<void>;
  updateTheme: (theme: string) => Promise<void>;
}

export const useSettingsStore = create<SettingsState>((set) => ({
  goldPrice: 0,
  appTheme: 'ocean',
  isLoading: false,

  fetchSettings: async () => {
    set({ isLoading: true });
    try {
      const db = await getDb();
      
      const goldResult = await db.getFirstAsync<{ value: string }>('SELECT value FROM settings WHERE key = ?', ['goldPrice']);
      if (goldResult) {
        set({ goldPrice: parseFloat(goldResult.value) || 0 });
      }

      const themeResult = await db.getFirstAsync<{ value: string }>('SELECT value FROM settings WHERE key = ?', ['appTheme']);
      if (themeResult) {
        set({ appTheme: themeResult.value });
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

  updateTheme: async (theme: string) => {
    try {
      const db = await getDb();
      await db.runAsync(
        'INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)',
        ['appTheme', theme]
      );
      set({ appTheme: theme });
    } catch (error) {
      console.error('Update theme error:', error);
      throw error;
    }
  },
}));

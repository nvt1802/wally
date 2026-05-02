import { getDb } from "@/db/client";
import { create } from "zustand";

interface SettingsState {
  goldPrice: number;
  exchangeRates: Record<string, number>;
  appTheme: string;
  notificationEnabled: boolean;
  notificationTime: string; // HH:mm format
  hideBalance: boolean;
  isLoading: boolean;
  fetchSettings: () => Promise<void>;
  updateGoldPrice: (price: number) => Promise<void>;
  updateExchangeRate: (key: string, price: number) => Promise<void>;
  updateTheme: (theme: string) => Promise<void>;
  updateNotificationEnabled: (enabled: boolean) => Promise<void>;
  updateNotificationTime: (time: string) => Promise<void>;
  toggleHideBalance: () => Promise<void>;
}

export const useSettingsStore = create<SettingsState>((set, get) => ({
  goldPrice: 0,
  exchangeRates: {
    gold: 0,
    usd: 0,
    eur: 0,
    btc: 0,
  },
  appTheme: "ocean",
  notificationEnabled: false,
  notificationTime: "20:00",
  hideBalance: false,
  isLoading: false,

  fetchSettings: async () => {
    set({ isLoading: true });
    try {
      const db = await getDb();

      // Fetch all settings at once
      const allSettings = await db.getAllAsync<{ key: string; value: string }>(
        "SELECT key, value FROM settings",
      );

      const settingsMap = allSettings.reduce(
        (acc, curr) => {
          acc[curr.key] = curr.value;
          return acc;
        },
        {} as Record<string, string>,
      );

      const exchangeRates = {
        gold: parseFloat(settingsMap["goldPrice"]) || 0,
        usd: parseFloat(settingsMap["usdPrice"]) || 0,
        eur: parseFloat(settingsMap["eurPrice"]) || 0,
        btc: parseFloat(settingsMap["btcPrice"]) || 0,
      };

      set({
        goldPrice: exchangeRates.gold,
        exchangeRates,
        appTheme: settingsMap["appTheme"] || "ocean",
        notificationEnabled: settingsMap["notificationEnabled"] === "true",
        notificationTime: settingsMap["notificationTime"] || "20:00",
        hideBalance: settingsMap["hideBalance"] === "true",
      });
    } catch (error) {
      console.error("Fetch settings error:", error);
    } finally {
      set({ isLoading: false });
    }
  },

  updateGoldPrice: async (price: number) => {
    try {
      const db = await getDb();
      await db.runAsync(
        "INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)",
        ["goldPrice", price.toString()],
      );
      set((state) => ({
        goldPrice: price,
        exchangeRates: { ...state.exchangeRates, gold: price },
      }));
    } catch (error) {
      console.error("Update gold price error:", error);
      throw error;
    }
  },

  updateExchangeRate: async (key: string, price: number) => {
    const dbKey = key === "gold" ? "goldPrice" : `${key}Price`;
    try {
      const db = await getDb();
      await db.runAsync(
        "INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)",
        [dbKey, price.toString()],
      );
      set((state) => {
        const newRates = { ...state.exchangeRates, [key]: price };
        return {
          exchangeRates: newRates,
          goldPrice: key === "gold" ? price : state.goldPrice,
        };
      });
    } catch (error) {
      console.error(`Update ${key} rate error:`, error);
      throw error;
    }
  },

  updateTheme: async (theme: string) => {
    try {
      const db = await getDb();
      await db.runAsync(
        "INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)",
        ["appTheme", theme],
      );
      set({ appTheme: theme });
    } catch (error) {
      console.error("Update theme error:", error);
      throw error;
    }
  },

  updateNotificationEnabled: async (enabled: boolean) => {
    try {
      const db = await getDb();
      await db.runAsync(
        "INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)",
        ["notificationEnabled", enabled.toString()],
      );
      set({ notificationEnabled: enabled });
    } catch (error) {
      console.error("Update notification status error:", error);
      throw error;
    }
  },

  updateNotificationTime: async (time: string) => {
    try {
      const db = await getDb();
      await db.runAsync(
        "INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)",
        ["notificationTime", time],
      );
      set({ notificationTime: time });
    } catch (error) {
      console.error("Update notification time error:", error);
      throw error;
    }
  },

  toggleHideBalance: async () => {
    const newValue = !get().hideBalance;
    try {
      const db = await getDb();
      await db.runAsync(
        "INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)",
        ["hideBalance", newValue.toString()],
      );
      set({ hideBalance: newValue });
    } catch (error) {
      console.error("Toggle hide balance error:", error);
      throw error;
    }
  },
}));

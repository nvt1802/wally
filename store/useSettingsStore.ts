import { getDb } from "@/db/client";
import { auth } from "@/lib/firebase";
import i18n from "@/lib/i18n";
import { AIService } from "@/services/AIService";
import { create } from "zustand";

interface AIModelInfo {
  name: string;
  displayName: string;
  description: string;
}

interface SettingsState {
  goldPrice: number;
  exchangeRates: Record<string, number>;
  appTheme: string;
  notificationEnabled: boolean;
  notificationTime: string; // HH:mm format
  locationReminderEnabled: boolean;
  hideBalance: boolean;
  language: string;
  aiModel: string;
  aiModelChat: string;
  aiModelVoice: string;
  aiModelForecast: string;
  aiModelOCR: string;
  availableModels: AIModelInfo[];
  dailySpendingLimit: number;
  isLoading: boolean;
  fetchSettings: () => Promise<void>;
  fetchAvailableModels: () => Promise<void>;
  reset: () => void;
  updateGoldPrice: (price: number) => Promise<void>;
  updateExchangeRate: (key: string, price: number) => Promise<void>;
  updateTheme: (theme: string) => Promise<void>;
  updateLanguage: (lang: string) => Promise<void>;
  updateNotificationEnabled: (enabled: boolean) => Promise<void>;
  updateNotificationTime: (time: string) => Promise<void>;
  updateLocationReminderEnabled: (enabled: boolean) => Promise<void>;
  updateAIModel: (
    model: string,
    feature?: "chat" | "voice" | "forecast" | "ocr",
  ) => Promise<void>;
  toggleHideBalance: () => Promise<void>;
  updateDailySpendingLimit: (limit: number) => Promise<void>;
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
  locationReminderEnabled: false,
  hideBalance: false,
  language: "vi",
  aiModel: "gemini-1.5-flash",
  aiModelChat: "gemini-1.5-flash",
  aiModelVoice: "gemini-1.5-flash",
  aiModelForecast: "gemini-1.5-flash",
  aiModelOCR: "gemini-1.5-flash",
  availableModels: [],
  dailySpendingLimit: 0,
  isLoading: false,

  fetchAvailableModels: async () => {
    try {
      const models = await AIService.listModels();
      const mappedModels: AIModelInfo[] = models.map((m: any) => ({
        name: m.name.replace("models/", ""),
        displayName: m.displayName,
        description: m.description,
      }));
      set({ availableModels: mappedModels });
    } catch (error) {
      console.error("Fetch available models error:", error);
    }
  },

  fetchSettings: async () => {
    const uid = auth.currentUser?.uid || "local_user";
    set({ isLoading: true });
    try {
      const db = await getDb();

      // Fetch available models too
      get().fetchAvailableModels();

      // Fetch all settings for the current user or local user, prioritizing specific owner_id
      const allSettings = await db.getAllAsync<{ key: string; value: string }>(
        "SELECT key, value FROM settings WHERE owner_id = ? OR owner_id IS NULL ORDER BY (CASE WHEN owner_id = ? THEN 1 ELSE 0 END) ASC",
        [uid, uid],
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
        locationReminderEnabled:
          settingsMap["locationReminderEnabled"] === "true",
        hideBalance: settingsMap["hideBalance"] === "true",
        language: settingsMap["language"] || "vi",
        aiModel: settingsMap["aiModel"] || "gemini-1.5-flash",
        aiModelChat:
          settingsMap["aiModelChat"] ||
          settingsMap["aiModel"] ||
          "gemini-1.5-flash",
        aiModelVoice:
          settingsMap["aiModelVoice"] ||
          settingsMap["aiModel"] ||
          "gemini-1.5-flash",
        aiModelForecast:
          settingsMap["aiModelForecast"] ||
          settingsMap["aiModel"] ||
          "gemini-1.5-flash",
        aiModelOCR:
          settingsMap["aiModelOCR"] ||
          settingsMap["aiModel"] ||
          "gemini-1.5-flash",
        dailySpendingLimit: parseFloat(settingsMap["dailySpendingLimit"]) || 0,
      });

      console.log("Settings fetched successfully for user:", uid);

      // Update i18n language if different
      const savedLang = settingsMap["language"] || "vi";
      if (i18n.language !== savedLang) {
        i18n.changeLanguage(savedLang);
      }
    } catch (error) {
      console.error("Fetch settings error:", error);
    } finally {
      set({ isLoading: false });
    }
  },

  reset: () =>
    set({
      goldPrice: 0,
      exchangeRates: { gold: 0, usd: 0, eur: 0, btc: 0 },
      appTheme: "ocean",
      notificationEnabled: false,
      notificationTime: "20:00",
      locationReminderEnabled: false,
      hideBalance: false,
      language: "vi",
      aiModel: "gemini-1.5-flash",
      aiModelChat: "gemini-1.5-flash",
      aiModelVoice: "gemini-1.5-flash",
      aiModelForecast: "gemini-1.5-flash",
      aiModelOCR: "gemini-1.5-flash",
      availableModels: [],
      dailySpendingLimit: 0,
      isLoading: false,
    }),

  updateGoldPrice: async (price: number) => {
    const uid = auth.currentUser?.uid || "local_user";

    try {
      const db = await getDb();
      await db.runAsync(
        "INSERT OR REPLACE INTO settings (key, value, owner_id, updated_at) VALUES (?, ?, ?, ?)",
        ["goldPrice", price.toString(), uid, new Date().toISOString()],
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
    const uid = auth.currentUser?.uid || "local_user";

    const dbKey = key === "gold" ? "goldPrice" : `${key}Price`;
    try {
      const db = await getDb();
      await db.runAsync(
        "INSERT OR REPLACE INTO settings (key, value, owner_id, updated_at) VALUES (?, ?, ?, ?)",
        [dbKey, price.toString(), uid, new Date().toISOString()],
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
    const uid = auth.currentUser?.uid || "local_user";

    try {
      const db = await getDb();
      await db.runAsync(
        "INSERT OR REPLACE INTO settings (key, value, owner_id, updated_at) VALUES (?, ?, ?, ?)",
        ["appTheme", theme, uid, new Date().toISOString()],
      );
      set({ appTheme: theme });
    } catch (error) {
      console.error("Update theme error:", error);
      throw error;
    }
  },
  updateLanguage: async (lang: string) => {
    const uid = auth.currentUser?.uid || "local_user";

    try {
      const db = await getDb();
      await db.runAsync(
        "INSERT OR REPLACE INTO settings (key, value, owner_id, updated_at) VALUES (?, ?, ?, ?)",
        ["language", lang, uid, new Date().toISOString()],
      );
      set({ language: lang });
      i18n.changeLanguage(lang);
    } catch (error) {
      console.error("Update language error:", error);
      throw error;
    }
  },

  updateNotificationEnabled: async (enabled: boolean) => {
    const uid = auth.currentUser?.uid || "local_user";

    try {
      const db = await getDb();
      await db.runAsync(
        "INSERT OR REPLACE INTO settings (key, value, owner_id, updated_at) VALUES (?, ?, ?, ?)",
        [
          "notificationEnabled",
          enabled.toString(),
          uid,
          new Date().toISOString(),
        ],
      );
      set({ notificationEnabled: enabled });
    } catch (error) {
      console.error("Update notification status error:", error);
      throw error;
    }
  },

  updateNotificationTime: async (time: string) => {
    const uid = auth.currentUser?.uid || "local_user";

    try {
      const db = await getDb();
      await db.runAsync(
        "INSERT OR REPLACE INTO settings (key, value, owner_id, updated_at) VALUES (?, ?, ?, ?)",
        ["notificationTime", time, uid, new Date().toISOString()],
      );
      set({ notificationTime: time });
    } catch (error) {
      console.error("Update notification time error:", error);
      throw error;
    }
  },

  updateLocationReminderEnabled: async (enabled: boolean) => {
    const uid = auth.currentUser?.uid || "local_user";

    try {
      const db = await getDb();
      await db.runAsync(
        "INSERT OR REPLACE INTO settings (key, value, owner_id, updated_at) VALUES (?, ?, ?, ?)",
        [
          "locationReminderEnabled",
          enabled.toString(),
          uid,
          new Date().toISOString(),
        ],
      );
      set({ locationReminderEnabled: enabled });
    } catch (error) {
      console.error("Update location reminder status error:", error);
      throw error;
    }
  },

  toggleHideBalance: async () => {
    const uid = auth.currentUser?.uid || "local_user";

    const newValue = !get().hideBalance;
    try {
      const db = await getDb();
      await db.runAsync(
        "INSERT OR REPLACE INTO settings (key, value, owner_id, updated_at) VALUES (?, ?, ?, ?)",
        ["hideBalance", newValue.toString(), uid, new Date().toISOString()],
      );
      set({ hideBalance: newValue });
    } catch (error) {
      console.error("Toggle hide balance error:", error);
      throw error;
    }
  },

  updateAIModel: async (
    model: string,
    feature?: "chat" | "voice" | "forecast" | "ocr",
  ) => {
    const uid = auth.currentUser?.uid || "local_user";

    const key = feature
      ? `aiModel${feature.charAt(0).toUpperCase() + feature.slice(1)}`
      : "aiModel";

    try {
      const db = await getDb();
      await db.runAsync(
        "INSERT OR REPLACE INTO settings (key, value, owner_id, updated_at) VALUES (?, ?, ?, ?)",
        [key, model, uid, new Date().toISOString()],
      );
      set({ [key]: model } as any);
    } catch (error) {
      console.error(`Update AI model (${key}) error:`, error);
      throw error;
    }
  },
  updateDailySpendingLimit: async (limit: number) => {
    const uid = auth.currentUser?.uid || "local_user";

    try {
      const db = await getDb();
      await db.runAsync(
        "INSERT OR REPLACE INTO settings (key, value, owner_id, updated_at) VALUES (?, ?, ?, ?)",
        ["dailySpendingLimit", limit.toString(), uid, new Date().toISOString()],
      );
      set({ dailySpendingLimit: limit });
    } catch (error) {
      console.error("Update daily spending limit error:", error);
      throw error;
    }
  },
}));

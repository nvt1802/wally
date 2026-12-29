import { getDb } from "@/db/client";
import { auth } from "@/lib/firebase";
import i18n from "@/lib/i18n";
import { AIService } from "@/services/AIService";
import { GoldPriceEntry, GoldPriceService } from "@/services/GoldPriceService";
import { create } from "zustand";

interface AIModelInfo {
  name: string;
  displayName: string;
  description: string;
}

export interface DashboardSection {
  id: string;
  nameKey: string;
  visible: boolean;
  order: number;
}

interface SettingsState {
  goldPrice: number;
  goldPrices: GoldPriceEntry[];
  selectedGoldType: string;
  exchangeRates: Record<string, number>;
  appTheme: string;
  displayMode: string;
  themeAccent: string;
  backgroundImageSetting: string;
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
  tabBarColor: string;
  tabBarBgColor: string;
  autoFocusAmount: boolean;
  showFloatingAI: boolean;
  isLoading: boolean;
  fetchSettings: () => Promise<void>;
  fetchAvailableModels: () => Promise<void>;
  fetchExternalRates: () => Promise<void>;
  fetchGoldPrices: () => Promise<GoldPriceEntry[]>;
  selectGoldType: (code: string) => Promise<void>;
  reset: () => void;
  updateGoldPrice: (price: number) => Promise<void>;
  updateExchangeRate: (key: string, price: number) => Promise<void>;
  updateTheme: (theme: string) => Promise<void>;
  updateDisplayMode: (mode: string) => Promise<void>;
  updateThemeAccent: (accent: string) => Promise<void>;
  updateBackgroundImageSetting: (bg: string) => Promise<void>;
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
  updateTabBarColor: (color: string) => Promise<void>;
  updateTabBarBgColor: (color: string) => Promise<void>;
  updateAutoFocusAmount: (enabled: boolean) => Promise<void>;
  updateShowFloatingAI: (enabled: boolean) => Promise<void>;
  dashboardLayout: DashboardSection[];
  updateDashboardLayout: (layout: DashboardSection[]) => Promise<void>;
}

export const useSettingsStore = create<SettingsState>((set, get) => ({
  goldPrice: 0,
  goldPrices: [],
  selectedGoldType: "24K",
  exchangeRates: {
    gold: 0,
    usd: 0,
    eur: 0,
    btc: 0,
  },
  appTheme: "ocean",
  displayMode: "dark",
  themeAccent: "ocean",
  backgroundImageSetting: "ocean",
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
  tabBarColor: "#5B7FFF",
  tabBarBgColor: "", // Empty string means use theme default
  autoFocusAmount: false,
  showFloatingAI: true,
  isLoading: false,
  dashboardLayout: [
    {
      id: "total_assets",
      nameKey: "dashboard.total_balance",
      visible: true,
      order: 0,
    },
    { id: "goals", nameKey: "goals.summary_title", visible: true, order: 1 },
    {
      id: "ai_insight",
      nameKey: "dashboard.ai_insight_locked",
      visible: true,
      order: 2,
    },
    {
      id: "weekly_spending",
      nameKey: "dashboard.weekly_spending",
      visible: true,
      order: 3,
    },
    {
      id: "gold_prices",
      nameKey: "dashboard.gold_prices",
      visible: true,
      order: 4,
    },
    {
      id: "accounts_assets",
      nameKey: "dashboard.accounts_assets",
      visible: true,
      order: 5,
    },
    {
      id: "recent_transactions",
      nameKey: "dashboard.recent_transactions",
      visible: true,
      order: 6,
    },
  ],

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

  fetchExternalRates: async () => {
    const fetchRate = async (currency: string) => {
      try {
        const response = await fetch(
          `https://fxapi.app/api/${currency}/vnd.json`,
        );
        const data = await response.json();
        return data.rate || 0;
      } catch (error) {
        console.error(`Fetch ${currency} rate error:`, error);
        return 0;
      }
    };

    const [usdRate, eurRate, btcRate, goldEntries] = await Promise.all([
      fetchRate("usd"),
      fetchRate("eur"),
      (async () => {
        try {
          const response = await fetch(
            "https://api.coingecko.com/api/v3/simple/price?ids=bitcoin&vs_currencies=vnd,usd",
          );
          const data = await response.json();
          return { vnd: data.bitcoin?.vnd || 0, usd: data.bitcoin?.usd || 0 };
        } catch (error) {
          console.error("Fetch BTC rate error:", error);
          return { vnd: 0, usd: 0 };
        }
      })(),
      GoldPriceService.fetchLatestGoldPrices().catch((error) => {
        console.error("Fetch gold prices error:", error);
        return [] as GoldPriceEntry[];
      }),
    ]);

    try {
      const currentRates = get().exchangeRates;
      const selectedType = get().selectedGoldType || "24K";
      const matchedGold =
        goldEntries.find((g) => g.code === selectedType) || goldEntries[0];
      const fetchedGoldPrice =
        matchedGold?.sellPrice || matchedGold?.buyPrice || 0;

      if (
        usdRate > 0 ||
        eurRate > 0 ||
        btcRate.vnd > 0 ||
        goldEntries.length > 0
      ) {
        set({
          goldPrices:
            goldEntries.length > 0 ? goldEntries : get().goldPrices,
          goldPrice: fetchedGoldPrice > 0 ? fetchedGoldPrice : get().goldPrice,
          exchangeRates: {
            ...currentRates,
            gold:
              fetchedGoldPrice > 0 ? fetchedGoldPrice : currentRates.gold,
            usd: usdRate > 0 ? Math.floor(usdRate) : currentRates.usd,
            eur: eurRate > 0 ? Math.floor(eurRate) : currentRates.eur,
            btc: btcRate.vnd > 0 ? Math.floor(btcRate.vnd) : currentRates.btc,
            btc_usd:
              btcRate.usd > 0 ? Math.floor(btcRate.usd) : currentRates.btc_usd,
          },
        });
      }
    } catch (error) {
      console.error("Global fetch external rates error:", error);
    }
  },

  fetchGoldPrices: async () => {
    const goldEntries = await GoldPriceService.fetchLatestGoldPrices();
    const selectedType = get().selectedGoldType || "24K";
    const matchedGold =
      goldEntries.find((g) => g.code === selectedType) || goldEntries[0];
    const fetchedGoldPrice =
      matchedGold?.sellPrice || matchedGold?.buyPrice || 0;

    set((state) => ({
      goldPrices: goldEntries,
      goldPrice: fetchedGoldPrice > 0 ? fetchedGoldPrice : state.goldPrice,
      exchangeRates: {
        ...state.exchangeRates,
        gold: fetchedGoldPrice > 0 ? fetchedGoldPrice : state.exchangeRates.gold,
      },
    }));
    return goldEntries;
  },

  selectGoldType: async (code: string) => {
    const uid = auth.currentUser?.uid || "local_user";
    const matched = get().goldPrices.find((g) => g.code === code);
    const newPrice = matched?.sellPrice || matched?.buyPrice || get().goldPrice;

    set((state) => ({
      selectedGoldType: code,
      goldPrice: newPrice,
      exchangeRates: {
        ...state.exchangeRates,
        gold: newPrice,
      },
    }));

    try {
      const db = await getDb();
      await db.runAsync(
        "INSERT OR REPLACE INTO settings (key, value, owner_id, updated_at) VALUES (?, ?, ?, ?)",
        ["selectedGoldType", code, uid, new Date().toISOString()],
      );
    } catch (error) {
      console.error("Save selectedGoldType error:", error);
    }
  },

  fetchSettings: async () => {
    const uid = auth.currentUser?.uid || "local_user";
    set({ isLoading: true });
    try {
      const db = await getDb();

      // Fetch available models and external rates
      get().fetchAvailableModels();
      get().fetchExternalRates();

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

      const savedTheme = settingsMap["appTheme"] || "ocean";
      const savedDisplayMode =
        settingsMap["displayMode"] ||
        (savedTheme === "light"
          ? "light"
          : savedTheme === "gold"
            ? "gold"
            : savedTheme === "midnight"
              ? "midnight"
              : "dark");
      const savedThemeAccent =
        settingsMap["themeAccent"] ||
        (savedTheme === "forest"
          ? "forest"
          : savedTheme === "sunset"
            ? "sunset"
            : "ocean");
      const savedBgSetting =
        settingsMap["backgroundImageSetting"] || savedTheme;

      set({
        goldPrice: exchangeRates.gold,
        selectedGoldType: settingsMap["selectedGoldType"] || "24K",
        exchangeRates,
        appTheme: savedTheme,
        displayMode: savedDisplayMode,
        themeAccent: savedThemeAccent,
        backgroundImageSetting: savedBgSetting,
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
        tabBarColor: settingsMap["tabBarColor"] || "#5B7FFF",
        tabBarBgColor: settingsMap["tabBarBgColor"] || "",
        autoFocusAmount: settingsMap["autoFocusAmount"] === "true",
        showFloatingAI: settingsMap["showFloatingAI"] !== "false",
      });

      let savedLayout: any[] = [];
      try {
        if (settingsMap["dashboardLayout"]) {
          savedLayout = JSON.parse(settingsMap["dashboardLayout"]);
        }
      } catch (e) {
        console.error("Error parsing dashboard layout:", e);
      }

      const defaultLayout = [
        {
          id: "total_assets",
          nameKey: "dashboard.total_balance",
          visible: true,
          order: 0,
        },
        {
          id: "goals",
          nameKey: "goals.summary_title",
          visible: true,
          order: 1,
        },
        {
          id: "ai_insight",
          nameKey: "dashboard.ai_insight_locked",
          visible: true,
          order: 2,
        },
        {
          id: "weekly_spending",
          nameKey: "dashboard.weekly_spending",
          visible: true,
          order: 3,
        },
        {
          id: "gold_prices",
          nameKey: "dashboard.gold_prices",
          visible: true,
          order: 4,
        },
        {
          id: "accounts_assets",
          nameKey: "dashboard.accounts_assets",
          visible: true,
          order: 5,
        },
        {
          id: "recent_transactions",
          nameKey: "dashboard.recent_transactions",
          visible: true,
          order: 6,
        },
      ];

      const mergedLayout = defaultLayout
        .map((defSec) => {
          const savedSec = savedLayout.find((s) => s.id === defSec.id);
          return {
            ...defSec,
            visible: savedSec ? savedSec.visible : defSec.visible,
            order:
              savedSec && typeof savedSec.order === "number"
                ? savedSec.order
                : defSec.order,
          };
        })
        .sort((a, b) => a.order - b.order);

      set({ dashboardLayout: mergedLayout });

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
      displayMode: "dark",
      themeAccent: "ocean",
      backgroundImageSetting: "ocean",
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
      tabBarColor: "#5B7FFF",
      tabBarBgColor: "",
      autoFocusAmount: false,
      showFloatingAI: true,
      isLoading: false,
      dashboardLayout: [
        {
          id: "total_assets",
          nameKey: "dashboard.total_balance",
          visible: true,
          order: 0,
        },
        {
          id: "goals",
          nameKey: "goals.summary_title",
          visible: true,
          order: 1,
        },
        {
          id: "ai_insight",
          nameKey: "dashboard.ai_insight_locked",
          visible: true,
          order: 2,
        },
        {
          id: "weekly_spending",
          nameKey: "dashboard.weekly_spending",
          visible: true,
          order: 3,
        },
        {
          id: "gold_prices",
          nameKey: "dashboard.gold_prices",
          visible: true,
          order: 4,
        },
        {
          id: "accounts_assets",
          nameKey: "dashboard.accounts_assets",
          visible: true,
          order: 5,
        },
        {
          id: "recent_transactions",
          nameKey: "dashboard.recent_transactions",
          visible: true,
          order: 6,
        },
      ],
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
    const mode =
      theme === "light"
        ? "light"
        : theme === "gold"
          ? "gold"
          : theme === "midnight"
            ? "midnight"
            : "dark";
    const accent =
      theme === "forest"
        ? "forest"
        : theme === "sunset"
          ? "sunset"
          : theme === "ocean"
            ? "ocean"
            : get().themeAccent;
    const bg = theme;

    try {
      const db = await getDb();
      await db.runAsync(
        "INSERT OR REPLACE INTO settings (key, value, owner_id, updated_at) VALUES (?, ?, ?, ?)",
        ["appTheme", theme, uid, new Date().toISOString()],
      );
      await db.runAsync(
        "INSERT OR REPLACE INTO settings (key, value, owner_id, updated_at) VALUES (?, ?, ?, ?)",
        ["displayMode", mode, uid, new Date().toISOString()],
      );
      await db.runAsync(
        "INSERT OR REPLACE INTO settings (key, value, owner_id, updated_at) VALUES (?, ?, ?, ?)",
        ["themeAccent", accent, uid, new Date().toISOString()],
      );
      await db.runAsync(
        "INSERT OR REPLACE INTO settings (key, value, owner_id, updated_at) VALUES (?, ?, ?, ?)",
        ["backgroundImageSetting", bg, uid, new Date().toISOString()],
      );
      set({
        appTheme: theme,
        displayMode: mode,
        themeAccent: accent,
        backgroundImageSetting: bg,
      });
    } catch (error) {
      console.error("Update theme error:", error);
      throw error;
    }
  },

  updateDisplayMode: async (mode: string) => {
    const uid = auth.currentUser?.uid || "local_user";
    let newAppTheme = "ocean";
    if (mode === "light") newAppTheme = "light";
    else if (mode === "gold") newAppTheme = "gold";
    else if (mode === "midnight") newAppTheme = "midnight";
    else {
      newAppTheme = get().themeAccent || "ocean";
    }

    try {
      const db = await getDb();
      await db.runAsync(
        "INSERT OR REPLACE INTO settings (key, value, owner_id, updated_at) VALUES (?, ?, ?, ?)",
        ["displayMode", mode, uid, new Date().toISOString()],
      );
      await db.runAsync(
        "INSERT OR REPLACE INTO settings (key, value, owner_id, updated_at) VALUES (?, ?, ?, ?)",
        ["appTheme", newAppTheme, uid, new Date().toISOString()],
      );
      set({ displayMode: mode, appTheme: newAppTheme });
    } catch (error) {
      console.error("Update display mode error:", error);
      throw error;
    }
  },

  updateThemeAccent: async (accent: string) => {
    const uid = auth.currentUser?.uid || "local_user";
    const mode = get().displayMode;
    const newAppTheme = mode === "dark" ? accent : get().appTheme;

    try {
      const db = await getDb();
      await db.runAsync(
        "INSERT OR REPLACE INTO settings (key, value, owner_id, updated_at) VALUES (?, ?, ?, ?)",
        ["themeAccent", accent, uid, new Date().toISOString()],
      );
      if (mode === "dark") {
        await db.runAsync(
          "INSERT OR REPLACE INTO settings (key, value, owner_id, updated_at) VALUES (?, ?, ?, ?)",
          ["appTheme", newAppTheme, uid, new Date().toISOString()],
        );
      }
      set({
        themeAccent: accent,
        appTheme: mode === "dark" ? newAppTheme : get().appTheme,
      });
    } catch (error) {
      console.error("Update theme accent error:", error);
      throw error;
    }
  },

  updateBackgroundImageSetting: async (bg: string) => {
    const uid = auth.currentUser?.uid || "local_user";

    try {
      const db = await getDb();
      await db.runAsync(
        "INSERT OR REPLACE INTO settings (key, value, owner_id, updated_at) VALUES (?, ?, ?, ?)",
        ["backgroundImageSetting", bg, uid, new Date().toISOString()],
      );
      set({ backgroundImageSetting: bg });
    } catch (error) {
      console.error("Update background image error:", error);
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

    const key =
      feature === "ocr"
        ? "aiModelOCR"
        : feature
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
  updateTabBarColor: async (color: string) => {
    const uid = auth.currentUser?.uid || "local_user";

    try {
      const db = await getDb();
      await db.runAsync(
        "INSERT OR REPLACE INTO settings (key, value, owner_id, updated_at) VALUES (?, ?, ?, ?)",
        ["tabBarColor", color, uid, new Date().toISOString()],
      );
      set({ tabBarColor: color });
    } catch (error) {
      console.error("Update tab bar color error:", error);
      throw error;
    }
  },
  updateTabBarBgColor: async (color: string) => {
    const uid = auth.currentUser?.uid || "local_user";

    try {
      const db = await getDb();
      await db.runAsync(
        "INSERT OR REPLACE INTO settings (key, value, owner_id, updated_at) VALUES (?, ?, ?, ?)",
        ["tabBarBgColor", color, uid, new Date().toISOString()],
      );
      set({ tabBarBgColor: color });
    } catch (error) {
      console.error("Update tab bar bg color error:", error);
      throw error;
    }
  },

  updateDashboardLayout: async (layout: DashboardSection[]) => {
    const uid = auth.currentUser?.uid || "local_user";
    try {
      const db = await getDb();
      const orderedLayout = layout.map((sec, idx) => ({ ...sec, order: idx }));
      const serialized = JSON.stringify(orderedLayout);
      await db.runAsync(
        "INSERT OR REPLACE INTO settings (key, value, owner_id, updated_at) VALUES (?, ?, ?, ?)",
        ["dashboardLayout", serialized, uid, new Date().toISOString()],
      );
      set({ dashboardLayout: orderedLayout });
    } catch (error) {
      console.error("Update dashboard layout error:", error);
      throw error;
    }
  },

  updateAutoFocusAmount: async (enabled: boolean) => {
    const uid = auth.currentUser?.uid || "local_user";
    try {
      const db = await getDb();
      await db.runAsync(
        "INSERT OR REPLACE INTO settings (key, value, owner_id, updated_at) VALUES (?, ?, ?, ?)",
        ["autoFocusAmount", enabled.toString(), uid, new Date().toISOString()],
      );
      set({ autoFocusAmount: enabled });
    } catch (error) {
      console.error("Update auto focus amount error:", error);
      throw error;
    }
  },
  updateShowFloatingAI: async (enabled: boolean) => {
    const uid = auth.currentUser?.uid || "local_user";
    try {
      const db = await getDb();
      await db.runAsync(
        "INSERT OR REPLACE INTO settings (key, value, owner_id, updated_at) VALUES (?, ?, ?, ?)",
        ["showFloatingAI", enabled.toString(), uid, new Date().toISOString()],
      );
      set({ showFloatingAI: enabled });
    } catch (error) {
      console.error("Update showFloatingAI error:", error);
      throw error;
    }
  },
}));

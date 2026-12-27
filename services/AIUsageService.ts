import AsyncStorage from "@react-native-async-storage/async-storage";

export type AIFeatureKey = "chat" | "voice" | "forecast" | "ocr";

export interface FeatureUsageStats {
  todayRequests: number;
  todayTokens: number;
  monthRequests: number;
  monthTokens: number;
  lastModel?: string;
  lastUsedAt?: string;
  lastStatus: "idle" | "ok" | "quota_exceeded" | "error";
  lastErrorMessage?: string;
  lastErrorAt?: string;
}

export interface AIUsageSummary {
  todayDate: string;
  monthKey: string;
  totalTodayRequests: number;
  totalTodayTokens: number;
  totalMonthRequests: number;
  totalMonthTokens: number;
  byFeature: Record<AIFeatureKey, FeatureUsageStats>;
}

const STORAGE_KEY = "wally_ai_usage_v1";

const createEmptyFeatureStats = (): FeatureUsageStats => ({
  todayRequests: 0,
  todayTokens: 0,
  monthRequests: 0,
  monthTokens: 0,
  lastStatus: "idle",
});

const getDateKeys = () => {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return {
    todayDate: `${y}-${m}-${d}`,
    monthKey: `${y}-${m}`,
  };
};

const createEmptySummary = (): AIUsageSummary => {
  const { todayDate, monthKey } = getDateKeys();
  return {
    todayDate,
    monthKey,
    totalTodayRequests: 0,
    totalTodayTokens: 0,
    totalMonthRequests: 0,
    totalMonthTokens: 0,
    byFeature: {
      chat: createEmptyFeatureStats(),
      voice: createEmptyFeatureStats(),
      forecast: createEmptyFeatureStats(),
      ocr: createEmptyFeatureStats(),
    },
  };
};

const normalizeRollover = (summary: AIUsageSummary): AIUsageSummary => {
  const { todayDate, monthKey } = getDateKeys();
  const isNewDay = summary.todayDate !== todayDate;
  const isNewMonth = summary.monthKey !== monthKey;

  if (!isNewDay && !isNewMonth) return summary;

  const nextByFeature = { ...summary.byFeature };
  (Object.keys(nextByFeature) as AIFeatureKey[]).forEach((key) => {
    const cur = nextByFeature[key] || createEmptyFeatureStats();
    nextByFeature[key] = {
      ...cur,
      todayRequests: isNewDay ? 0 : cur.todayRequests,
      todayTokens: isNewDay ? 0 : cur.todayTokens,
      monthRequests: isNewMonth ? 0 : cur.monthRequests,
      monthTokens: isNewMonth ? 0 : cur.monthTokens,
    };
  });

  return {
    ...summary,
    todayDate,
    monthKey,
    totalTodayRequests: isNewDay ? 0 : summary.totalTodayRequests,
    totalTodayTokens: isNewDay ? 0 : summary.totalTodayTokens,
    totalMonthRequests: isNewMonth ? 0 : summary.totalMonthRequests,
    totalMonthTokens: isNewMonth ? 0 : summary.totalMonthTokens,
    byFeature: nextByFeature,
  };
};

export class AIUsageService {
  static async getSummary(): Promise<AIUsageSummary> {
    try {
      const raw = await AsyncStorage.getItem(STORAGE_KEY);
      if (!raw) return createEmptySummary();
      const parsed = JSON.parse(raw) as AIUsageSummary;
      const base = createEmptySummary();
      const merged: AIUsageSummary = {
        ...base,
        ...parsed,
        byFeature: {
          ...base.byFeature,
          ...(parsed.byFeature || {}),
        },
      };
      return normalizeRollover(merged);
    } catch (error) {
      console.error("AIUsageService - getSummary error:", error);
      return createEmptySummary();
    }
  }

  static async recordSuccess(
    feature: AIFeatureKey,
    model: string,
    usageMetadata?: {
      totalTokenCount?: number;
      promptTokenCount?: number;
      candidatesTokenCount?: number;
    },
  ): Promise<void> {
    try {
      const current = await this.getSummary();
      const tokens =
        Number(usageMetadata?.totalTokenCount) ||
        (Number(usageMetadata?.promptTokenCount) || 0) +
          (Number(usageMetadata?.candidatesTokenCount) || 0);

      const prevFeature = current.byFeature[feature] || createEmptyFeatureStats();

      const updated: AIUsageSummary = {
        ...current,
        totalTodayRequests: current.totalTodayRequests + 1,
        totalTodayTokens: current.totalTodayTokens + tokens,
        totalMonthRequests: current.totalMonthRequests + 1,
        totalMonthTokens: current.totalMonthTokens + tokens,
        byFeature: {
          ...current.byFeature,
          [feature]: {
            ...prevFeature,
            todayRequests: prevFeature.todayRequests + 1,
            todayTokens: prevFeature.todayTokens + tokens,
            monthRequests: prevFeature.monthRequests + 1,
            monthTokens: prevFeature.monthTokens + tokens,
            lastModel: model,
            lastUsedAt: new Date().toISOString(),
            lastStatus: "ok",
            lastErrorMessage: undefined,
          },
        },
      };

      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    } catch (error) {
      console.error("AIUsageService - recordSuccess error:", error);
    }
  }

  static async recordError(
    feature: AIFeatureKey,
    model: string,
    error: any,
  ): Promise<void> {
    try {
      const current = await this.getSummary();
      const prevFeature = current.byFeature[feature] || createEmptyFeatureStats();
      const message = String(error?.message || error || "");
      const statusStr = String(error?.status || "");
      const code = Number(error?.code || 0);

      const isQuotaError =
        code === 429 ||
        statusStr === "RESOURCE_EXHAUSTED" ||
        /quota|rate\s*limit|resource_exhausted|429/i.test(message);

      const updated: AIUsageSummary = {
        ...current,
        byFeature: {
          ...current.byFeature,
          [feature]: {
            ...prevFeature,
            lastModel: model,
            lastStatus: isQuotaError ? "quota_exceeded" : "error",
            lastErrorMessage: message.slice(0, 180),
            lastErrorAt: new Date().toISOString(),
          },
        },
      };

      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    } catch (err) {
      console.error("AIUsageService - recordError error:", err);
    }
  }

  static async resetStats(): Promise<AIUsageSummary> {
    const empty = createEmptySummary();
    try {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(empty));
    } catch (error) {
      console.error("AIUsageService - resetStats error:", error);
    }
    return empty;
  }
}

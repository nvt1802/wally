import { GoalSummaryCard } from "@/components/accounts/GoalSummaryCard";
import { WeeklySpendingChart } from "@/components/dashboard/WeeklySpendingChart";
import { GlassCard } from "@/components/ui/GlassCard";
import { useAccountStore } from "@/store/useAccountStore";
import { useAuthStore } from "@/store/useAuthStore";
import { useCategoryStore } from "@/store/useCategoryStore";
import { useGoalStore } from "@/store/useGoalStore";
import { useSettingsStore } from "@/store/useSettingsStore";
import { useTransactionStore } from "@/store/useTransactionStore";
import { formatCurrency, formatExchangeRate } from "@/utils/format";
import { getIcon } from "@/utils/icons";
import { format, isSameDay, subDays } from "date-fns";
import * as Haptics from "expo-haptics";
import { useRouter } from "expo-router";
import {
  ArrowLeftRight,
  Award,
  Brain,
  ChevronRight,
  Coins,
  CreditCard,
  Eye,
  EyeOff,
  Sparkles,
  TrendingDown,
  TrendingUp,
  Users,
  Wallet,
} from "lucide-react-native";
import { useCallback, useEffect, useMemo } from "react";
import {
  Image,
  ImageBackground,
  RefreshControl,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

import { getAppBackground, isLightTheme, useThemeColors } from "@/utils/theme";

import { useAchievementStore } from "@/store/useAchievementStore";
import { LinearGradient } from "expo-linear-gradient";
import { useTranslation } from "react-i18next";

export default function DashboardScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const { progress, fetchData: fetchAchievements } = useAchievementStore();
  const { primary, subText, backgroundImageSetting } = useThemeColors();

  const isAILocked = (progress?.level || 1) < 20;

  const {
    transactions,
    fetchTransactions,
    isLoading: loadingTransactions,
  } = useTransactionStore();
  const { fetchCategories, getCategoryById } = useCategoryStore();
  const {
    accounts,
    fetchAccounts,
    isLoading: loadingAccounts,
  } = useAccountStore();
  const { goals, fetchGoals } = useGoalStore();
  const {
    exchangeRates,
    goldPrices,
    selectedGoldType,
    selectGoldType,
    fetchGoldPrices,
    appTheme,
    fetchSettings,
    hideBalance,
    toggleHideBalance,
    dashboardLayout,
  } = useSettingsStore();
  const { user } = useAuthStore();

  const isLight = isLightTheme(appTheme);
  const textColor = isLight ? "text-slate-900" : "text-white";
  const subTextColor = isLight ? "text-slate-500" : "text-slate-400";
  const iconColor = isLight ? "#0F172A" : "#FFFFFF";
  const currentMonth = format(new Date(), "yyyy-MM");

  const loadData = useCallback(async () => {
    try {
      await Promise.all([
        fetchTransactions(currentMonth),
        fetchCategories(),
        fetchAccounts(),
        fetchSettings(),
        fetchAchievements(),
        fetchGoals(),
      ]);
    } catch (error) {
      console.error("Error refreshing data:", error);
    }
  }, [
    fetchTransactions,
    currentMonth,
    fetchCategories,
    fetchAccounts,
    fetchSettings,
    fetchAchievements,
    fetchGoals,
  ]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const stats = useMemo(() => {
    const totalAssets = accounts.reduce((sum, acc) => {
      if (acc.type === "investment") {
        const type = acc.assetType || "other";
        const currentPrice = exchangeRates[type] || acc.assetPurchasePrice || 0;
        return sum + (acc.assetQuantity || 0) * currentPrice;
      }
      return sum + acc.currentBalance;
    }, 0);
    const income = transactions
      .filter((t) => t.type === "income" && !t.excludeFromReport)
      .reduce((sum, t) => sum + t.amount, 0);
    const expense = transactions
      .filter((t) => t.type === "expense" && !t.excludeFromReport)
      .reduce((sum, t) => sum + t.amount, 0);
    return { income, expense, totalAssets };
  }, [transactions, accounts, exchangeRates]);

  const goalSummary = useMemo(() => {
    const totalTarget = goals.reduce((sum, g) => sum + g.targetAmount, 0);
    const totalCurrent = goals.reduce((sum, g) => sum + g.currentAmount, 0);
    const progressVal = totalTarget > 0 ? totalCurrent / totalTarget : 0;
    return {
      totalTarget,
      totalCurrent,
      progress: progressVal,
      count: goals.length,
    };
  }, [goals]);

  const renderAvatar = () => {
    if (user?.photoURL) {
      return (
        <Image
          source={{ uri: user.photoURL }}
          className="w-10 h-10 rounded-full"
        />
      );
    }
    return (
      <View
        className={`w-10 h-10 rounded-full items-center justify-center ${isLight ? "bg-slate-200" : "bg-slate-800"}`}
      >
        <Text className={`${textColor} font-bold text-lg`}>
          {(user?.displayName || user?.email || "W")[0].toUpperCase()}
        </Text>
      </View>
    );
  };

  return (
    <ImageBackground
      key={backgroundImageSetting}
      source={getAppBackground(appTheme, backgroundImageSetting)}
      className="flex-1"
      resizeMode="cover"
    >
      <ScrollView
        className="flex-1 px-5 pt-[50px]"
        contentContainerStyle={{ paddingBottom: 160 }}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={loadingTransactions || loadingAccounts}
            onRefresh={loadData}
            tintColor={isLight ? "#000" : "#fff"}
          />
        }
      >
        {/* Dynamic Header with Profile & Level */}
        <View className="flex-row items-center justify-between mb-8 px-1">
          <View className="flex-1">
            <View className="flex-row items-center gap-2">
              <Text className={`${subTextColor} text-sm font-medium`}>
                {t("dashboard.welcome_back")}
              </Text>
              <Text className={`${textColor} text-sm font-black`}>
                {user?.displayName || user?.email?.split("@")[0]}
              </Text>
            </View>
            <View className="flex-row items-center mt-1">
              <TouchableOpacity
                onPress={() => router.push("/profile" as any)}
                className="flex-row items-center gap-1.5"
              >
                <View className="bg-yellow-500/20 px-2 py-0.5 rounded-full flex-row items-center gap-1">
                  <Award size={10} color="#EAB308" />
                  <Text className="text-yellow-500 text-[10px] font-black uppercase">
                    Lvl {progress?.level || 1}
                  </Text>
                </View>
                {/* Mini Progress Bar */}
                <View
                  className={`w-20 h-1 rounded-full ${isLight ? "bg-black/5" : "bg-white/10"}`}
                >
                  <View
                    className="h-full bg-yellow-500 rounded-full"
                    style={{
                      width: `${Math.min(100, ((progress?.experience || 0) / ((progress?.level || 1) * 100)) * 100)}%`,
                    }}
                  />
                </View>
              </TouchableOpacity>
            </View>
          </View>
          <TouchableOpacity
            onPress={() => router.push("/profile" as any)}
            className="p-1 rounded-full border border-white/20 shadow-sm"
          >
            {renderAvatar()}
          </TouchableOpacity>
        </View>

        {/* Dynamic Sortable Sections */}
        {dashboardLayout.map((section) => {
          if (!section.visible) return null;

          switch (section.id) {
            case "total_assets":
              return (
                <GlassCard
                  key="total_assets"
                  className="mb-4 p-5"
                  borderRadius={28}
                >
                  <View className="flex-row justify-between items-start mb-4">
                    <View>
                      <View className="flex-row items-center gap-2 mb-1">
                        <View
                          className={`p-1.5 rounded-lg ${isLight ? "bg-black/5" : "bg-white/10"}`}
                        >
                          <Wallet size={14} color={iconColor} />
                        </View>
                        <Text
                          className={`${subTextColor} text-[10px] font-black uppercase tracking-[2px]`}
                        >
                          {t("dashboard.total_balance")}
                        </Text>
                      </View>
                      <View className="flex-row items-center gap-3">
                        <Text className={`${textColor} text-2xl font-black`}>
                          {formatCurrency(stats.totalAssets, hideBalance)}
                        </Text>
                        <TouchableOpacity
                          onPress={toggleHideBalance}
                          hitSlop={{ top: 20, bottom: 20, left: 20, right: 20 }}
                        >
                          {hideBalance ? (
                            <EyeOff size={20} color={iconColor} opacity={0.4} />
                          ) : (
                            <Eye size={20} color={iconColor} opacity={0.4} />
                          )}
                        </TouchableOpacity>
                      </View>
                    </View>
                    <TouchableOpacity
                      onPress={() => router.push("/reports" as any)}
                      className={`w-10 h-10 rounded-full items-center justify-center ${isLight ? "bg-black/5" : "bg-white/5"}`}
                    >
                      <Sparkles size={20} color={primary} />
                    </TouchableOpacity>
                  </View>

                  <View className={`flex-row gap-6 mt-2 pt-3 border-t ${isLight ? "border-black/5" : "border-white/5"}`}>
                    <View className="flex-row items-center gap-2">
                      <View className="w-7 h-7 rounded-full bg-green-500/10 items-center justify-center">
                        <TrendingUp size={14} color="#22C55E" />
                      </View>
                      <View>
                        <Text
                          className={`${subTextColor} text-[9px] font-black uppercase tracking-wider`}
                        >
                          {t("dashboard.income")}
                        </Text>
                        <Text className={`${textColor} text-[13px] font-black`}>
                          {formatCurrency(stats.income, hideBalance)}
                        </Text>
                      </View>
                    </View>

                    <View className="flex-row items-center gap-2">
                      <View className="w-7 h-7 rounded-full bg-red-500/10 items-center justify-center">
                        <TrendingDown size={14} color="#EF4444" />
                      </View>
                      <View>
                        <Text
                          className={`${subTextColor} text-[9px] font-black uppercase tracking-wider`}
                        >
                          {t("dashboard.expense")}
                        </Text>
                        <Text className={`${textColor} text-[13px] font-black`}>
                          {formatCurrency(stats.expense, hideBalance)}
                        </Text>
                      </View>
                    </View>
                  </View>
                </GlassCard>
              );

            case "goals":
              return (
                <GoalSummaryCard
                  key="goals"
                  totalTarget={goalSummary.totalTarget}
                  totalCurrent={goalSummary.totalCurrent}
                  progress={goalSummary.progress}
                  count={goalSummary.count}
                  onPress={() => {
                    Haptics.selectionAsync();
                    router.push("/goals" as any);
                  }}
                />
              );

            case "ai_insight":
              if (isAILocked) return null;
              return (
                <TouchableOpacity
                  key="ai_insight"
                  onPress={() => router.push("/ai-advisor" as any)}
                  activeOpacity={0.9}
                >
                  <LinearGradient
                    colors={["#8B5CF6", "#6366F1"]}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    className="mb-6 rounded-[28px] overflow-hidden p-[1px]"
                    style={{ borderRadius: 28 }}
                  >
                    <View
                      className={`p-4 rounded-[27px] ${isLight ? "bg-white/90" : "bg-black/80"} overflow-hidden`}
                      style={{ borderRadius: 27 }}
                    >
                      <View className="flex-row items-center justify-between">
                        <View className="flex-row items-center gap-3">
                          <View className="w-10 h-10 rounded-2xl bg-purple-500 items-center justify-center">
                            <Brain size={22} color="#fff" />
                          </View>
                          <View>
                            <Text
                              className={`${textColor} text-[13px] font-black`}
                            >
                              {t("dashboard.ai_insight_ready")}
                            </Text>
                            <Text className={`${subTextColor} text-[10px]`}>
                              {t("dashboard.ai_ready_hint")}
                            </Text>
                          </View>
                        </View>
                        <ChevronRight size={16} color={subText} />
                      </View>
                    </View>
                  </LinearGradient>
                </TouchableOpacity>
              );

            case "weekly_spending":
              return (() => {
                const last7Days = Array.from({ length: 7 }, (_, i) =>
                  subDays(new Date(), 6 - i),
                );
                const weeklyLabels = last7Days.map((date) =>
                  format(date, "EE"),
                );
                const weeklyData = last7Days.map((day) => {
                  return (
                    transactions
                      .filter(
                        (t) =>
                          t.type === "expense" &&
                          !t.excludeFromReport &&
                          isSameDay(new Date(t.date), day),
                      )
                      .reduce((sum, t) => sum + t.amount, 0) / 1000
                  );
                });

                return (
                  <View key="weekly_spending">
                    <View className="flex-row justify-between items-center mb-4 px-1">
                      <Text
                        className={`${textColor} text-sm font-black uppercase tracking-[2px] opacity-80`}
                      >
                        {t("dashboard.weekly_spending")}
                      </Text>
                      <TouchableOpacity
                        onPress={() => router.push("/reports" as any)}
                      >
                        <Text className="text-blue-500 text-[10px] font-black uppercase tracking-wider">
                          {t("dashboard.view_all")}
                        </Text>
                      </TouchableOpacity>
                    </View>
                    <TouchableOpacity
                      activeOpacity={0.9}
                      onPress={() => router.push("/reports" as any)}
                    >
                      <WeeklySpendingChart
                        data={weeklyData}
                        labels={weeklyLabels}
                        isLight={isLight}
                      />
                    </TouchableOpacity>
                  </View>
                );
              })();

            case "gold_prices":
              return (
                <View key="gold_prices" className="mb-6">
                  <View className="flex-row items-center justify-between mb-3 px-1">
                    <View className="flex-row items-center gap-2">
                      <Coins size={16} color="#F59E0B" />
                      <Text className={`${textColor} text-lg font-black`}>
                        {t("dashboard.gold_prices")}
                      </Text>
                    </View>
                    <TouchableOpacity
                      onPress={() => {
                        Haptics.selectionAsync();
                        router.push("/exchange-rates" as any);
                      }}
                    >
                      <Text className="text-amber-500 text-[10px] font-black uppercase tracking-wider">
                        {t("dashboard.view_all")}
                      </Text>
                    </TouchableOpacity>
                  </View>

                  {goldPrices.length === 0 ? (
                    <TouchableOpacity
                      activeOpacity={0.7}
                      onPress={() => fetchGoldPrices().catch(console.error)}
                    >
                      <GlassCard className="p-4 items-center" borderRadius={24}>
                        <Text className={`${subTextColor} text-xs font-bold`}>
                          {t("settings.exchange_rates.gold_source")}
                        </Text>
                      </GlassCard>
                    </TouchableOpacity>
                  ) : (
                    <ScrollView
                      horizontal
                      showsHorizontalScrollIndicator={false}
                      contentContainerStyle={{ paddingRight: 8 }}
                    >
                      {goldPrices.map((g) => {
                        const isSelected = g.code === selectedGoldType;
                        return (
                          <TouchableOpacity
                            key={g.code}
                            activeOpacity={0.8}
                            onPress={() => {
                              Haptics.selectionAsync();
                              selectGoldType(g.code);
                            }}
                            className="mr-3"
                            style={{ width: 158 }}
                          >
                            <GlassCard
                              intensity={isLight ? 75 : 25}
                              borderRadius={22}
                              className={`p-3.5 border ${
                                isSelected
                                  ? "border-amber-500/50"
                                  : isLight
                                    ? "border-black/5"
                                    : "border-white/10"
                              }`}
                            >
                              <View className="flex-row items-center justify-between mb-2">
                                <Text
                                  className={`${textColor} text-[12px] font-black flex-1`}
                                  numberOfLines={1}
                                >
                                  {g.name}
                                </Text>
                                <Text className="text-amber-500 text-[9px] font-black uppercase ml-1">
                                  /{g.unit}
                                </Text>
                              </View>

                              <View className="flex-row items-center justify-between mb-1">
                                <Text
                                  className={`${subTextColor} text-[10px] font-bold`}
                                >
                                  {t("settings.exchange_rates.gold_buy")}
                                </Text>
                                <Text
                                  className={`${textColor} text-[11px] font-bold`}
                                >
                                  {formatExchangeRate(g.buyPrice.toString())}
                                </Text>
                              </View>

                              <View className="flex-row items-center justify-between">
                                <Text
                                  className={`${subTextColor} text-[10px] font-bold`}
                                >
                                  {t("settings.exchange_rates.gold_sell")}
                                </Text>
                                <Text className="text-amber-500 text-[12px] font-black">
                                  {formatExchangeRate(g.sellPrice.toString())}
                                </Text>
                              </View>
                            </GlassCard>
                          </TouchableOpacity>
                        );
                      })}
                    </ScrollView>
                  )}
                </View>
              );

            case "accounts_assets":
              return (
                <View key="accounts_assets">
                  {/* Accounts & Assets Section */}
                  <View className="flex-row justify-between items-center mb-4 px-1">
                    <View className="flex-row items-center gap-2">
                      <Text
                        className={`${textColor} text-sm font-black uppercase tracking-[2px] opacity-80`}
                      >
                        {t("dashboard.accounts_assets")}
                      </Text>
                      <View className="bg-blue-500/10 px-1.5 py-0.5 rounded-full">
                        <Text className="text-blue-500 text-[8px] font-black">
                          {accounts.length}
                        </Text>
                      </View>
                    </View>
                    <TouchableOpacity
                      onPress={() => router.push("/accounts" as any)}
                    >
                      <Text className="text-blue-500 text-[10px] font-black uppercase tracking-wider">
                        {t("dashboard.manage")}
                      </Text>
                    </TouchableOpacity>
                  </View>

                  <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    className="-mx-4 px-4 mb-8"
                  >
                    {/* Regular Consumer Accounts */}
                    {accounts
                      .filter(
                        (acc) =>
                          !["savings", "investment", "asset"].includes(
                            acc.type,
                          ),
                      )
                      .map((acc) => (
                        <TouchableOpacity
                          key={acc.id}
                          onPress={() => router.push("/accounts" as any)}
                          activeOpacity={0.8}
                        >
                          <GlassCard
                            className="w-44 h-[145px] mr-3 p-4"
                            borderRadius={32}
                          >
                            <View className="flex-1 justify-between">
                              <View className="flex-row justify-between items-start">
                                <View
                                  className="w-10 h-10 rounded-2xl items-center justify-center"
                                  style={{ backgroundColor: acc.color + "15" }}
                                >
                                  {getIcon(acc.icon, 20, acc.color)}
                                </View>
                                {acc.walletId &&
                                acc.ownerId &&
                                acc.ownerId !== user?.uid ? (
                                  <View className="bg-blue-500/20 p-1.5 rounded-lg">
                                    <Users size={12} color="#3B82F6" />
                                  </View>
                                ) : (
                                  <CreditCard
                                    size={14}
                                    color={
                                      isLight
                                        ? "rgba(0,0,0,0.1)"
                                        : "rgba(255,255,255,0.1)"
                                    }
                                  />
                                )}
                              </View>

                              <View>
                                <Text
                                  className={`${subTextColor} text-[9px] font-black uppercase tracking-widest mb-1`}
                                  numberOfLines={1}
                                >
                                  {acc.name}
                                </Text>
                                <Text
                                  className={`${textColor} text-[18px] font-black`}
                                >
                                  {formatCurrency(
                                    acc.currentBalance,
                                    hideBalance,
                                  )}
                                </Text>
                              </View>
                            </View>
                          </GlassCard>
                        </TouchableOpacity>
                      ))}

                    {/* Aggregated Gold/Investment Card */}
                    {(() => {
                      const investmentAccounts = accounts.filter(
                        (acc) => acc.type === "investment",
                      );
                      if (investmentAccounts.length === 0) return null;

                      const totalQuantity = investmentAccounts.reduce(
                        (sum, acc) => sum + (acc.assetQuantity || 0),
                        0,
                      );
                      const totalValue = investmentAccounts.reduce(
                        (sum, acc) => {
                          const type = acc.assetType || "other";
                          const currentPrice =
                            exchangeRates[type] || acc.assetPurchasePrice || 0;
                          return sum + (acc.assetQuantity || 0) * currentPrice;
                        },
                        0,
                      );
                      const totalPurchaseValue = investmentAccounts.reduce(
                        (sum, acc) =>
                          sum +
                          (acc.assetQuantity || 0) *
                            (acc.assetPurchasePrice || 0),
                        0,
                      );

                      const totalProfit = totalValue - totalPurchaseValue;
                      const profitPercent =
                        totalPurchaseValue > 0
                          ? (totalProfit / totalPurchaseValue) * 100
                          : 0;

                      return (
                        <TouchableOpacity
                          onPress={() => router.push("/accounts" as any)}
                          activeOpacity={0.8}
                        >
                          <GlassCard
                            className={`w-44 h-[145px] mr-3 p-4 border ${isLight ? "border-yellow-500/10" : "border-yellow-500/20"}`}
                            borderRadius={32}
                          >
                            <View className="flex-1 justify-between">
                              <View className="flex-row justify-between items-start">
                                <View className="w-10 h-10 rounded-2xl items-center justify-center bg-yellow-500/20">
                                  {getIcon("TrendingUp", 20, "#EAB308")}
                                </View>
                                <View
                                  className={`px-2 py-1 rounded-lg ${totalProfit >= 0 ? "bg-green-500/10" : "bg-red-500/10"}`}
                                >
                                  <Text
                                    className={`text-[8px] font-black ${totalProfit >= 0 ? "text-green-400" : "text-red-400"}`}
                                  >
                                    {totalProfit >= 0 ? "+" : ""}
                                    {profitPercent.toFixed(1)}%
                                  </Text>
                                </View>
                              </View>

                              <View>
                                <Text
                                  className="text-yellow-500/60 text-[9px] font-black uppercase tracking-widest mb-1"
                                  numberOfLines={1}
                                >
                                  {t("dashboard.total_accumulation")}
                                </Text>
                                <Text
                                  className={`${textColor} text-[15px] font-black`}
                                >
                                  {totalQuantity}{" "}
                                  {investmentAccounts[0]?.assetUnit ||
                                    t("dashboard.unit_gold")}
                                </Text>
                              </View>

                              <View
                                className={`pt-2 border-t ${isLight ? "border-black/5" : "border-white/5"}`}
                              >
                                <Text className="text-yellow-500 text-[14px] font-black">
                                  {formatCurrency(totalValue, hideBalance)}
                                </Text>
                              </View>
                            </View>
                          </GlassCard>
                        </TouchableOpacity>
                      );
                    })()}
                  </ScrollView>
                </View>
              );

            case "recent_transactions":
              return (
                <View key="recent_transactions" className="mb-4">
                  {/* Compact Recent Activity Section */}
                  <View className="flex-row justify-between items-center mb-4 px-1">
                    <Text
                      className={`${textColor} text-sm font-black uppercase tracking-[2px] opacity-80`}
                    >
                      {t("dashboard.recent_transactions")}
                    </Text>
                    <TouchableOpacity
                      onPress={() => router.push("/transactions" as any)}
                    >
                      <Text className="text-blue-500 text-[10px] font-black uppercase tracking-wider">
                        {t("dashboard.view_all")}
                      </Text>
                    </TouchableOpacity>
                  </View>

                  {transactions.length === 0 ? (
                    <GlassCard className="py-12 items-center" borderRadius={32}>
                      <View
                        className={`w-12 h-12 rounded-full ${isLight ? "bg-slate-100" : "bg-slate-900"} items-center justify-center mb-3`}
                      >
                        <ArrowLeftRight
                          size={24}
                          color={subText}
                          opacity={0.5}
                        />
                      </View>
                      <Text
                        className={`${subTextColor} text-[11px] font-black uppercase tracking-[2px]`}
                      >
                        {t("transactions.empty")}
                      </Text>
                    </GlassCard>
                  ) : (
                    <GlassCard borderRadius={32} className="p-2">
                      {transactions.slice(0, 5).map((item, index) => {
                        const category = getCategoryById(item.categoryId || "");
                        const account = accounts.find(
                          (a) => a.id === item.accountId,
                        );
                        return (
                          <TouchableOpacity
                            key={item.id}
                            onPress={() => {
                              Haptics.selectionAsync();
                              router.push("/transactions");
                            }}
                            activeOpacity={0.7}
                            className={`flex-row items-center p-3.5 ${index !== transactions.slice(0, 5).length - 1 ? (isLight ? "border-b border-black/5" : "border-b border-white/5") : ""}`}
                          >
                            <View
                              className="w-11 h-11 rounded-2xl items-center justify-center mr-4"
                              style={{
                                backgroundColor:
                                  (category?.color || "#5B7FFF") + "15",
                              }}
                            >
                              {item.type === "transfer" ? (
                                <ArrowLeftRight size={22} color="#3498DB" />
                              ) : (
                                getIcon(
                                  category?.icon || "HelpCircle",
                                  22,
                                  category?.color ||
                                    (isLight ? "#000" : "#fff"),
                                )
                              )}
                            </View>

                            <View className="flex-1">
                              <Text
                                className={`${textColor} text-[14px] font-bold mb-0.5`}
                                numberOfLines={1}
                              >
                                {item.type === "transfer"
                                  ? t("transactions.transfer")
                                  : category?.name ||
                                    t("dashboard.unclassified")}
                              </Text>
                              <Text
                                className={`${subTextColor} text-[10px] font-medium`}
                              >
                                {account?.name || t("dashboard.account")} •{" "}
                                {format(new Date(item.date), "HH:mm • dd/MM")}
                              </Text>
                            </View>

                            <View className="items-end">
                              <Text
                                className={`text-[15px] font-black ${
                                  item.type === "income"
                                    ? "text-green-500"
                                    : item.type === "expense"
                                      ? "text-red-500"
                                      : "text-blue-500"
                                }`}
                              >
                                {item.type === "income"
                                  ? "+"
                                  : item.type === "expense"
                                    ? "-"
                                    : ""}
                                {formatCurrency(
                                  item.amount,
                                  hideBalance,
                                ).replace("₫", "")}
                              </Text>
                              <Text
                                className={`${subTextColor} text-[8px] font-black uppercase tracking-wider`}
                              >
                                VND
                              </Text>
                            </View>
                          </TouchableOpacity>
                        );
                      })}
                    </GlassCard>
                  )}
                </View>
              );

            default:
              return null;
          }
        })}
      </ScrollView>
    </ImageBackground>
  );
}

import { WeeklySpendingChart } from "@/components/dashboard/WeeklySpendingChart";
import { GlassCard } from "@/components/ui/GlassCard";
import { useAccountStore } from "@/store/useAccountStore";
import { useAuthStore } from "@/store/useAuthStore";
import { useCategoryStore } from "@/store/useCategoryStore";
import { useSettingsStore } from "@/store/useSettingsStore";
import { useTransactionStore } from "@/store/useTransactionStore";
import { formatCurrency } from "@/utils/format";
import { getIcon } from "@/utils/icons";
import { format, isSameDay, subDays } from "date-fns";
import * as Haptics from "expo-haptics";
import { useRouter } from "expo-router";
import {
  ArrowLeftRight,
  Brain,
  CreditCard,
  Eye,
  EyeOff,
  Lock,
  TrendingDown,
  TrendingUp,
  Users,
  Wallet,
  Zap,
} from "lucide-react-native";
import { useCallback, useEffect, useMemo } from "react";
import {
  ImageBackground,
  RefreshControl,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

import { getAppBackground, isLightTheme } from "@/utils/theme";

import { useAchievementStore } from "@/store/useAchievementStore";
import { LinearGradient } from "expo-linear-gradient";
import { useTranslation } from "react-i18next";

export default function DashboardScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const { progress } = useAchievementStore();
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
  const {
    exchangeRates,
    appTheme,
    fetchSettings,
    hideBalance,
    toggleHideBalance,
  } = useSettingsStore();
  const { user } = useAuthStore();

  const isLight = isLightTheme(appTheme);
  const textColor = isLight ? "text-slate-900" : "text-white";
  const subTextColor = isLight ? "text-slate-500" : "text-slate-400";
  const iconColor = isLight ? "#0F172A" : "#FFFFFF";
  const currentMonth = format(new Date(), "yyyy-MM");

  const loadData = useCallback(async () => {
    try {
      await fetchTransactions(currentMonth);
      await fetchCategories();
      await fetchAccounts();
      await fetchSettings();
    } catch (error) {
      console.error("Error refreshing data:", error);
    }
  }, [
    fetchTransactions,
    currentMonth,
    fetchCategories,
    fetchAccounts,
    fetchSettings,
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
      .filter((t) => t.type === "income")
      .reduce((sum, t) => sum + t.amount, 0);
    const expense = transactions
      .filter((t) => t.type === "expense")
      .reduce((sum, t) => sum + t.amount, 0);
    return { income, expense, totalAssets };
  }, [transactions, accounts, exchangeRates]);

  return (
    <ImageBackground
      source={getAppBackground(appTheme)}
      className="flex-1"
      resizeMode="cover"
    >
      <ScrollView
        className="flex-1 px-5 pt-[60px]"
        contentContainerStyle={{ paddingBottom: 160 }}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={loadingTransactions || loadingAccounts}
            onRefresh={loadData}
            tintColor="#fff"
          />
        }
      >
        {/* Standardized Header */}
        <View className="mb-8 px-1">
          <Text className={`${textColor} text-4xl font-black tracking-tight`}>
            Wally
          </Text>
          <Text
            className={`${subTextColor} text-[11px] font-black uppercase tracking-[3px] mt-1`}
          >
            {t("dashboard.budget_status")}
          </Text>
        </View>

        {/* Compact Summary Card */}
        <GlassCard className="mb-6" borderRadius={24}>
          <View className="py-2">
            <View className="flex-row justify-between items-center mb-3">
              <View>
                <View className="flex-row items-center gap-2 mb-0.5">
                  <Text
                    className={`${subTextColor} text-[8px] font-black uppercase tracking-[1.5px]`}
                  >
                    {t("dashboard.total_balance")}
                  </Text>
                  <TouchableOpacity
                    onPress={toggleHideBalance}
                    hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                  >
                    {hideBalance ? (
                      <EyeOff size={10} color={iconColor} opacity={0.5} />
                    ) : (
                      <Eye size={10} color={iconColor} opacity={0.5} />
                    )}
                  </TouchableOpacity>
                </View>
                <Text className={`${textColor} text-2xl font-black`}>
                  {formatCurrency(stats.totalAssets, hideBalance)}
                </Text>
              </View>
              <View
                className={`w-8 h-8 rounded-full ${isLight ? "bg-black/5" : "bg-white/5"} items-center justify-center border ${isLight ? "border-black/10" : "border-white/10"}`}
              >
                <Wallet size={16} color={iconColor} />
              </View>
            </View>

            <View
              className={`flex-row items-center justify-between p-2.5 rounded-2xl ${isLight ? "bg-black/5" : "bg-white/5"}`}
            >
              <View className="flex-row items-center gap-3">
                <View className="flex-row items-center gap-1.5">
                  <View className="w-5 h-5 rounded-full bg-green-500/20 items-center justify-center">
                    <TrendingUp size={10} color="#4ADE80" />
                  </View>
                  <View>
                    <Text className="text-green-400/60 text-[7px] font-black uppercase">
                      {t("dashboard.income")}
                    </Text>
                    <Text className={`${textColor} text-[12px] font-bold`}>
                      {formatCurrency(stats.income, hideBalance)}
                    </Text>
                  </View>
                </View>
                <View
                  className={`w-[1px] h-6 ${isLight ? "bg-black/10" : "bg-white/10"}`}
                />
                <View className="flex-row items-center gap-1.5">
                  <View className="w-5 h-5 rounded-full bg-red-500/20 items-center justify-center">
                    <TrendingDown size={10} color="#F87171" />
                  </View>
                  <View>
                    <Text className="text-red-400/60 text-[7px] font-black uppercase">
                      {t("dashboard.expense")}
                    </Text>
                    <Text className={`${textColor} text-[12px] font-bold`}>
                      {formatCurrency(stats.expense, hideBalance)}
                    </Text>
                  </View>
                </View>
              </View>

              <View className="items-end">
                <Text
                  className={`${subTextColor} text-[7px] font-black uppercase`}
                >
                  {t("dashboard.balance_in_month")}
                </Text>
                <Text
                  className={`${textColor} text-[12px] font-black ${stats.income - stats.expense >= 0 ? "text-green-400" : "text-red-400"}`}
                >
                  {formatCurrency(stats.income - stats.expense, hideBalance)}
                </Text>
              </View>
            </View>
          </View>
        </GlassCard>

        {/* Weekly Spending Chart */}
        {(() => {
          const last7Days = Array.from({ length: 7 }, (_, i) =>
            subDays(new Date(), 6 - i),
          );
          const weeklyLabels = last7Days.map((date) => format(date, "EE"));
          const weeklyData = last7Days.map((day) => {
            return (
              transactions
                .filter(
                  (t) =>
                    t.type === "expense" && isSameDay(new Date(t.date), day),
                )
                .reduce((sum, t) => sum + t.amount, 0) / 1000
            ); // In thousands for better display
          });

          return (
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
          );
        })()}

        {/* AI Insights Card */}
        <TouchableOpacity
          activeOpacity={0.9}
          onPress={() => {
            if (isAILocked) {
              Haptics.notificationAsync(
                Haptics.NotificationFeedbackType.Warning,
              );
            } else {
              router.push("/reports" as any);
            }
          }}
          className="mb-4"
        >
          <GlassCard
            intensity={isLight ? 80 : 30}
            borderRadius={32}
            className="overflow-hidden"
          >
            {isAILocked ? (
              <View className="p-5 flex-row items-center">
                <View className="w-12 h-12 rounded-2xl bg-black/5 items-center justify-center mr-4">
                  <Brain size={24} color={subTextColor} />
                  <View className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-slate-500 items-center justify-center border-2 border-white">
                    <Lock size={10} color="white" />
                  </View>
                </View>
                <View className="flex-1">
                  <Text className={`${textColor} text-sm font-black mb-1`}>
                    {t("dashboard.ai_insight_locked", "Dự báo tài chính AI")}
                  </Text>
                  <Text className={`${subTextColor} text-[10px] font-bold`}>
                    {t(
                      "dashboard.ai_unlock_hint",
                      "Đạt Cấp 20 để mở khóa tính năng phân tích thông minh",
                    )}
                  </Text>
                </View>
                <View className="bg-slate-500/10 px-2 py-1 rounded-lg">
                  <Text className="text-slate-500 text-[9px] font-black">
                    LVL 20
                  </Text>
                </View>
              </View>
            ) : (
              <LinearGradient
                colors={
                  isLight
                    ? ["#6366F110", "#A855F710"]
                    : ["#6366F120", "#A855F720"]
                }
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                className="p-5 flex-row items-center"
              >
                <View className="w-12 h-12 rounded-2xl bg-indigo-500 items-center justify-center mr-4 shadow-lg shadow-indigo-500/50">
                  <Zap size={24} color="white" fill="white" />
                </View>
                <View className="flex-1">
                  <Text className={`${textColor} text-sm font-black mb-1`}>
                    {t(
                      "dashboard.ai_insight_ready",
                      "AI đã sẵn sàng phân tích",
                    )}
                  </Text>
                  <Text className="text-indigo-400 text-[10px] font-bold">
                    {t(
                      "dashboard.ai_ready_hint",
                      "Chạm để xem dự báo chi tiêu tháng tới của bạn",
                    )}
                  </Text>
                </View>
                <View className="bg-indigo-500/20 px-2 py-1 rounded-lg">
                  <Text className="text-indigo-400 text-[9px] font-black">
                    PRO
                  </Text>
                </View>
              </LinearGradient>
            )}
          </GlassCard>
        </TouchableOpacity>

        {/* Accounts & Assets Section */}
        <View className="flex-row justify-between items-center mb-3 px-1">
          <Text
            className={`${textColor} text-sm font-black uppercase tracking-widest opacity-60`}
          >
            {t("dashboard.accounts_assets")}
          </Text>
          <TouchableOpacity onPress={() => router.push("/accounts" as any)}>
            <Text className="text-blue-400 text-[10px] font-bold uppercase">
              {t("dashboard.manage")}
            </Text>
          </TouchableOpacity>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          className="-mx-4 px-4 mb-6"
        >
          {/* Regular Consumer Accounts */}
          {accounts
            .filter(
              (acc) => !["savings", "investment", "asset"].includes(acc.type),
            )
            .map((acc) => (
              <TouchableOpacity
                key={acc.id}
                onPress={() => router.push("/accounts" as any)}
                activeOpacity={0.8}
              >
                <GlassCard
                  className="w-44 h-[145px] mr-3 p-4"
                  borderRadius={24}
                >
                  <View className="flex-1 justify-between">
                    <View className="flex-row justify-between items-start">
                      <View
                        className="w-8 h-8 rounded-xl items-center justify-center"
                        style={{ backgroundColor: acc.color + "20" }}
                      >
                        {getIcon(acc.icon, 16, acc.color)}
                      </View>
                      <CreditCard
                        size={12}
                        color={
                          isLight ? "rgba(0,0,0,0.1)" : "rgba(255,255,255,0.1)"
                        }
                      />
                    </View>

                    <View>
                      <View className="flex-row items-center mb-0.5">
                        <Text
                          className={`${subTextColor} text-[8px] font-black uppercase tracking-widest`}
                          numberOfLines={1}
                        >
                          {acc.name}
                        </Text>
                        {acc.walletId &&
                          acc.ownerId &&
                          acc.ownerId !== user?.uid && (
                            <View className="ml-1">
                              <Users size={8} color="#60A5FA" />
                            </View>
                          )}
                      </View>
                      <Text className={`${textColor} text-[16px] font-black`}>
                        {formatCurrency(acc.currentBalance)}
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
            const totalValue = investmentAccounts.reduce((sum, acc) => {
              const type = acc.assetType || "other";
              const currentPrice =
                exchangeRates[type] || acc.assetPurchasePrice || 0;
              return sum + (acc.assetQuantity || 0) * currentPrice;
            }, 0);
            const totalPurchaseValue = investmentAccounts.reduce(
              (sum, acc) =>
                sum + (acc.assetQuantity || 0) * (acc.assetPurchasePrice || 0),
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
                  borderRadius={24}
                >
                  <View className="flex-1 justify-between">
                    <View className="flex-row justify-between items-start">
                      <View className="w-9 h-9 rounded-2xl items-center justify-center bg-yellow-500/20">
                        {getIcon("TrendingUp", 18, "#EAB308")}
                      </View>
                      <View
                        className={`px-2 py-0.5 rounded-lg ${totalProfit >= 0 ? "bg-green-500/10" : "bg-red-500/10"}`}
                      >
                        <Text
                          className={`text-[7px] font-black ${totalProfit >= 0 ? "text-green-400" : "text-red-400"}`}
                        >
                          {totalProfit >= 0 ? "+" : ""}
                          {profitPercent.toFixed(1)}%
                        </Text>
                      </View>
                    </View>

                    <View>
                      <Text
                        className="text-yellow-500/60 text-[8px] font-black uppercase tracking-widest mb-0.5"
                        numberOfLines={1}
                      >
                        {t("dashboard.total_accumulation")}
                      </Text>
                      <Text className={`${textColor} text-[14px] font-black`}>
                        {totalQuantity}{" "}
                        {investmentAccounts[0]?.assetUnit ||
                          t("dashboard.unit_gold")}
                      </Text>
                    </View>

                    <View
                      className={`pt-2 border-t ${isLight ? "border-black/5" : "border-white/5"}`}
                    >
                      <Text
                        className={`${subTextColor} text-[7px] font-black uppercase tracking-widest mb-0.5`}
                      >
                        {t("dashboard.exchange_value")}
                      </Text>
                      <Text className="text-yellow-500 text-[13px] font-black">
                        {formatCurrency(totalValue, hideBalance)}
                      </Text>
                    </View>
                  </View>
                </GlassCard>
              </TouchableOpacity>
            );
          })()}
        </ScrollView>

        {/* Compact Recent Activity Section */}
        <View className="flex-row justify-between items-center mb-3 px-1">
          <Text
            className={`${textColor} text-sm font-black uppercase tracking-widest opacity-60`}
          >
            {t("dashboard.recent_transactions")}
          </Text>
          <TouchableOpacity onPress={() => router.push("/transactions" as any)}>
            <Text className="text-blue-400 text-[10px] font-bold uppercase">
              {t("dashboard.view_all")}
            </Text>
          </TouchableOpacity>
        </View>

        {transactions.length === 0 ? (
          <GlassCard className="py-8 items-center" borderRadius={20}>
            <Text
              className={`${subTextColor} text-[10px] font-black uppercase tracking-widest`}
            >
              {t("transactions.empty")}
            </Text>
          </GlassCard>
        ) : (
          <GlassCard borderRadius={24} className="p-1">
            {transactions.slice(0, 5).map((item, index) => {
              const category = getCategoryById(item.categoryId || "");
              const account = accounts.find((a) => a.id === item.accountId);
              return (
                <TouchableOpacity
                  key={item.id}
                  onPress={() => {
                    Haptics.selectionAsync();
                    router.push("/transactions");
                  }}
                  activeOpacity={0.7}
                  className={`flex-row items-center p-3 ${index !== transactions.slice(0, 5).length - 1 ? (isLight ? "border-b border-black/5" : "border-b border-white/5") : ""}`}
                >
                  <View
                    className="w-10 h-10 rounded-xl items-center justify-center mr-3"
                    style={{
                      backgroundColor: (category?.color || "#5B7FFF") + "15",
                    }}
                  >
                    {item.type === "transfer" ? (
                      <ArrowLeftRight size={20} color="#3498DB" />
                    ) : (
                      getIcon(
                        category?.icon || "HelpCircle",
                        20,
                        category?.color || "#fff",
                      )
                    )}
                  </View>

                  <View className="flex-1">
                    <Text
                      className={`${textColor} text-[13px] font-bold mb-0.5`}
                      numberOfLines={1}
                    >
                      {item.type === "transfer"
                        ? t("transactions.transfer")
                        : (category?.name || t("dashboard.unclassified"))}
                    </Text>
                    <Text className={`${subTextColor} text-[9px] font-medium`}>
                      {account?.name || t("dashboard.account")} •{" "}
                      {format(new Date(item.date), "HH:mm • dd/MM")}
                    </Text>
                  </View>

                  <View className="items-end">
                    <Text
                      className={`text-[14px] font-black ${
                        item.type === "income"
                          ? "text-green-400"
                          : item.type === "expense"
                            ? "text-red-400"
                            : "text-blue-400"
                      }`}
                    >
                      {item.type === "income" ? "+" : item.type === "expense" ? "-" : ""}
                      {formatCurrency(item.amount, hideBalance).replace(
                        "₫",
                        "",
                      )}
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
      </ScrollView>
    </ImageBackground>
  );
}

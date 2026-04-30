import { GlassCard } from "@/components/ui/GlassCard";
import { useCategoryStore } from "@/store/useCategoryStore";
import { useSettingsStore } from "@/store/useSettingsStore";
import { useTransactionStore } from "@/store/useTransactionStore";
import { getAppBackground, isLightTheme } from "@/utils/theme";
import { format } from "date-fns";
import * as Haptics from "expo-haptics";
import { ChevronLeft, ChevronRight } from "lucide-react-native";
import { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  Dimensions,
  ImageBackground,
  RefreshControl,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { PieChart } from "react-native-chart-kit";

const screenWidth = Dimensions.get("window").width;

export default function ReportsScreen() {
  const { t, i18n } = useTranslation();
  const { transactions, fetchTransactions, isLoading } = useTransactionStore();
  const { categories, fetchCategories } = useCategoryStore();
  const { appTheme, fetchSettings } = useSettingsStore();

  const isLight = isLightTheme(appTheme);
  const textColor = isLight ? "text-slate-900" : "text-white";
  const subTextColor = isLight ? "text-slate-500" : "text-white/40";

  const [currentDate, setCurrentDate] = useState(new Date());
  const monthString = format(currentDate, "yyyy-MM");
  const monthDisplay = format(currentDate, t("transactions.month_format"));

  useEffect(() => {
    fetchTransactions(monthString);
    fetchCategories();
    fetchSettings();
  }, [monthString, fetchTransactions, fetchCategories, fetchSettings]);

  const chartData = useMemo(() => {
    const expenses = transactions.filter((t) => t.type === "expense");
    const categoryTotals: Record<string, number> = {};

    expenses.forEach((t) => {
      const catId = t.categoryId || "unknown";
      categoryTotals[catId] = (categoryTotals[catId] || 0) + t.amount;
    });

    return Object.entries(categoryTotals)
      .map(([catId, total]) => {
        const category = categories.find((c) => c.id === catId);
        return {
          name: category?.name || t("dashboard.unclassified"),
          amount: total,
          color: category?.color || "#eee",
          legendFontColor: isLight
            ? "rgba(15, 23, 42, 0.6)"
            : "rgba(255,255,255,0.6)",
          legendFontSize: 10,
        };
      })
      .sort((a, b) => b.amount - a.amount);
  }, [transactions, categories, isLight, t]);

  const totalExpense = chartData.reduce((sum, item) => sum + item.amount, 0);

  const changeMonth = (offset: number) => {
    const newDate = new Date(currentDate);
    newDate.setMonth(newDate.getMonth() + offset);
    setCurrentDate(newDate);
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat(i18n.language === "vi" ? "vi-VN" : "en-US", {
      style: "currency",
      currency: "VND",
      maximumFractionDigits: 0,
    }).format(amount);
  };

  return (
    <ImageBackground
      source={getAppBackground(appTheme)}
      className="flex-1"
      resizeMode="cover"
    >
      <ScrollView
        className="flex-1"
        contentContainerStyle={{ paddingBottom: 120 }}
        refreshControl={
          <RefreshControl
            refreshing={isLoading}
            onRefresh={() => fetchTransactions(monthString)}
            tintColor={isLight ? "#0F172A" : "#fff"}
          />
        }
      >
        <View className="px-5 pt-[60px] mb-8">
          <Text className={`${textColor} text-3xl font-black tracking-tight`}>
            {t("reports.title")}
          </Text>
        </View>

        <View className="px-5 mb-8">
          <GlassCard className="p-1" intensity={isLight ? 80 : 30}>
            <View className="flex-row items-center justify-between px-2">
              <TouchableOpacity
                onPress={() => {
                  Haptics.selectionAsync();
                  changeMonth(-1);
                }}
                className="p-2"
              >
                <ChevronLeft size={24} color={isLight ? "#0F172A" : "white"} />
              </TouchableOpacity>
              <Text className={`${textColor} text-lg font-bold`}>
                {t("reports.month_prefix")} {monthDisplay}
              </Text>
              <TouchableOpacity
                onPress={() => {
                  Haptics.selectionAsync();
                  changeMonth(1);
                }}
                className="p-2"
              >
                <ChevronRight size={24} color={isLight ? "#0F172A" : "white"} />
              </TouchableOpacity>
            </View>
          </GlassCard>
        </View>

        {chartData.length > 0 ? (
          <View className="px-5">
            <GlassCard className="mb-8">
              <View className="items-center">
                <Text
                  className={`${subTextColor} text-[10px] font-black uppercase tracking-[3px] mb-6`}
                >
                  {t("reports.spending_allocation")}
                </Text>
                <PieChart
                  data={chartData}
                  width={screenWidth - 80}
                  height={220}
                  chartConfig={{
                    color: (opacity = 1) =>
                      isLight
                        ? `rgba(15, 23, 42, ${opacity})`
                        : `rgba(255, 255, 255, ${opacity})`,
                  }}
                  accessor="amount"
                  backgroundColor="transparent"
                  paddingLeft="15"
                  absolute
                />
                <View
                  className={`mt-6 pt-6 border-t ${isLight ? "border-black/5" : "border-white/5"} w-full items-center`}
                >
                  <Text
                    className={`${subTextColor} text-[9px] font-bold uppercase tracking-widest mb-1`}
                  >
                    {t("reports.total_spending")}
                  </Text>
                  <Text className="text-red-400 text-3xl font-black">
                    {formatCurrency(totalExpense)}
                  </Text>
                </View>
              </View>
            </GlassCard>

            <View className="flex-row items-center gap-2 mb-6">
              <View
                className={`w-1.5 h-1.5 rounded-full ${isLight ? "bg-slate-900/40" : "bg-white/40"}`}
              />
              <Text
                className={`${subTextColor} text-[10px] font-black tracking-widest uppercase`}
              >
                {t("reports.category_details")}
              </Text>
            </View>

            {chartData.map((item, index) => (
              <GlassCard key={index} className="mb-4 p-0">
                <View className="flex-row justify-between items-center p-4">
                  <View className="flex-row items-center gap-3">
                    <View
                      className="w-3 h-3 rounded-full"
                      style={{ backgroundColor: item.color }}
                    />
                    <Text className={`${textColor} text-base font-bold`}>
                      {item.name}
                    </Text>
                  </View>
                  <View className="items-end">
                    <Text className={`${textColor} text-base font-black`}>
                      {formatCurrency(item.amount)}
                    </Text>
                    <Text className={`${subTextColor} text-[10px] font-bold`}>
                      {((item.amount / totalExpense) * 100).toFixed(1)}%
                    </Text>
                  </View>
                </View>
              </GlassCard>
            ))}
          </View>
        ) : (
          <View className="items-center justify-center py-20">
            <Text
              className={`${subTextColor} text-sm font-black uppercase tracking-widest`}
            >
              {t("reports.no_data")}
            </Text>
          </View>
        )}
      </ScrollView>
    </ImageBackground>
  );
}

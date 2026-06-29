import { GlassCard } from "@/components/ui/GlassCard";
import { useCategoryStore } from "@/store/useCategoryStore";
import { useSettingsStore } from "@/store/useSettingsStore";
import { useTransactionStore } from "@/store/useTransactionStore";
import { formatCurrency } from "@/utils/format";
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
  const { t } = useTranslation();
  const { transactions, fetchTransactions, isLoading } = useTransactionStore();
  const { categories, fetchCategories } = useCategoryStore();
  const { appTheme, backgroundImageSetting, fetchSettings } =
    useSettingsStore();

  const isLight = isLightTheme(appTheme);
  const textColor = isLight ? "text-slate-900" : "text-white";
  const subTextColor = isLight ? "text-slate-500" : "text-slate-400";

  const [currentDate, setCurrentDate] = useState(new Date());
  const monthString = format(currentDate, "yyyy-MM");
  const monthDisplay = format(currentDate, t("transactions.month_format"));

  useEffect(() => {
    fetchTransactions(monthString);
    fetchCategories();
    fetchSettings();
  }, [monthString, fetchTransactions, fetchCategories, fetchSettings]);

  const chartData = useMemo(() => {
    const expenses = transactions.filter((t) => t.type === "expense" && !t.excludeFromReport);
    const categoryTotals: Record<string, number> = {};

    expenses.forEach((t) => {
      const catId = t.categoryId || "unknown";
      categoryTotals[catId] = (categoryTotals[catId] || 0) + t.amount;
    });

    return Object.entries(categoryTotals)
      .map(([catId, total]) => {
        const category = categories.find((c) => c.id === catId);
        const baseName = category?.name || t("dashboard.unclassified");
        return {
          name: `${baseName} (${formatCurrency(total)})`,
          displayName: baseName,
          amount: total,
          color: category?.color || "#eee",
          legendFontColor: isLight
            ? "rgba(15, 23, 42, 0.6)"
            : "rgba(255, 255, 255, 0.6)",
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

  return (
    <ImageBackground
      source={getAppBackground(appTheme, backgroundImageSetting)}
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
                  width={screenWidth - 40}
                  height={220}
                  chartConfig={{
                    color: (opacity = 1) =>
                      isLight
                        ? `rgba(15, 23, 42, ${opacity})`
                        : `rgba(255, 255, 255, ${opacity})`,
                  }}
                  accessor="amount"
                  backgroundColor="transparent"
                  paddingLeft={(screenWidth / 4).toString()}
                  absolute
                  hasLegend={false}
                />

                {/* Custom Legend for Vertical Layout */}
                <View className="flex-row flex-wrap justify-center gap-x-4 gap-y-2 mt-4 px-4">
                  {chartData.map((item, index) => (
                    <View key={index} className="flex-row items-center gap-1.5">
                      <View
                        className="w-2 h-2 rounded-full"
                        style={{ backgroundColor: item.color }}
                      />
                      <Text className={`${subTextColor} text-[10px] font-bold`}>
                        {item.name}
                      </Text>
                    </View>
                  ))}
                </View>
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

            {chartData.map((item, index) => {
              const percentage = (item.amount / totalExpense) * 100;
              return (
                <GlassCard key={index} className="mb-4 p-0" borderRadius={24}>
                  <View className="p-4">
                    <View className="flex-row justify-between items-center mb-3">
                      <View className="flex-row items-center gap-3">
                        <View
                          className="w-10 h-10 rounded-xl items-center justify-center"
                          style={{ backgroundColor: item.color + "15" }}
                        >
                          <View
                            className="w-3 h-3 rounded-full"
                            style={{ backgroundColor: item.color }}
                          />
                        </View>
                        <View>
                          <Text className={`${textColor} text-sm font-black`}>
                            {item.displayName}
                          </Text>
                          <Text
                            className={`${subTextColor} text-[10px] font-bold`}
                          >
                            {percentage.toFixed(1)}% {t("reports.of_total")}
                          </Text>
                        </View>
                      </View>
                      <Text className={`${textColor} text-sm font-black`}>
                        {formatCurrency(item.amount)}
                      </Text>
                    </View>

                    {/* Progress Bar */}
                    <View
                      className={`h-1.5 w-full rounded-full ${isLight ? "bg-black/5" : "bg-white/5"} overflow-hidden`}
                    >
                      <View
                        className="h-full rounded-full"
                        style={{
                          backgroundColor: item.color,
                          width: `${percentage}%`,
                        }}
                      />
                    </View>
                  </View>
                </GlassCard>
              );
            })}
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

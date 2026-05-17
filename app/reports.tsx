import { GlassCard } from "@/components/ui/GlassCard";
import { AIForecastResult, AIService } from "@/services/AIService";
import { useCategoryStore } from "@/store/useCategoryStore";
import { useSettingsStore } from "@/store/useSettingsStore";
import { useTransactionStore } from "@/store/useTransactionStore";
import { formatCurrency } from "@/utils/format";
import { getIcon } from "@/utils/icons";
import { getAppBackground, isLightTheme } from "@/utils/theme";
import {
  eachDayOfInterval,
  endOfMonth,
  format,
  isSameDay,
  startOfMonth,
  subMonths,
} from "date-fns";
import { enUS as enLocale, vi as viLocale } from "date-fns/locale";
import { useRouter } from "expo-router";
import {
  ChevronLeft,
  ChevronRight,
  Lightbulb,
  LineChart as LucideLineChart,
  List as LucideList,
  PieChart as LucidePieChart,
  TrendingDown,
  TrendingUp,
} from "lucide-react-native";
import { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  Dimensions,
  ImageBackground,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { LineChart, PieChart } from "react-native-chart-kit";

const screenWidth = Dimensions.get("window").width;

export default function ReportsScreen() {
  const { t, i18n } = useTranslation();
  const router = useRouter();
  const { transactions, fetchTransactions, getMonthlyStats } =
    useTransactionStore();
  const { categories, fetchCategories } = useCategoryStore();
  const { appTheme } = useSettingsStore();

  const isLight = isLightTheme(appTheme);
  const textColor = isLight ? "text-slate-900" : "text-white";
  const subTextColor = isLight ? "text-slate-500" : "text-slate-400";
  const iconColor = isLight ? "#0F172A" : "#FFFFFF";

  const [currentDate, setCurrentDate] = useState(new Date());
  const [prevStats, setPrevStats] = useState({ income: 0, expense: 0 });
  const [aiResult, setAiResult] = useState<AIForecastResult | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const monthString = format(currentDate, "yyyy-MM");
  const currentLocale = i18n.language === "vi" ? viLocale : enLocale;
  const monthDisplay = format(currentDate, "MMMM yyyy", {
    locale: currentLocale,
  });

  useEffect(() => {
    const loadStats = async () => {
      await fetchTransactions(monthString);
      await fetchCategories();

      const prevMonth = subMonths(currentDate, 1);
      const stats = await getMonthlyStats(format(prevMonth, "yyyy-MM"));
      setPrevStats(stats);
    };
    loadStats();
  }, [
    monthString,
    currentDate,
    fetchCategories,
    fetchTransactions,
    getMonthlyStats,
  ]);

  const stats = useMemo(() => {
    const income = transactions
      .filter((t) => t.type === "income")
      .reduce((sum, t) => sum + t.amount, 0);
    const expense = transactions
      .filter((t) => t.type === "expense")
      .reduce((sum, t) => sum + t.amount, 0);

    // Group expenses by category
    const categoryBreakdown = categories
      .map((cat) => {
        const total = transactions
          .filter((t) => t.type === "expense" && t.categoryId === cat.id)
          .reduce((sum, t) => sum + t.amount, 0);
        return {
          name: `${cat.name} (${formatCurrency(total)})`,
          displayName: cat.name,
          amount: total,
          color: cat.color,
          legendFontColor: isLight ? "#475569" : "#94A3B8",
          legendFontSize: 10,
          icon: cat.icon,
        };
      })
      .filter((c) => c.amount > 0)
      .sort((a, b) => b.amount - a.amount);

    // Daily trend data (Cumulative)
    const start = startOfMonth(currentDate);
    const end = endOfMonth(currentDate);
    const days = eachDayOfInterval({ start, end });

    let cumulative = 0;
    const dailyCumulative = days.map((day) => {
      const daily = transactions
        .filter((t) => t.type === "expense" && isSameDay(new Date(t.date), day))
        .reduce((sum, t) => sum + t.amount, 0);
      cumulative += daily;
      return cumulative;
    });

    // Simple forecast: avg daily * remaining days
    const today = new Date();
    const isCurrentMonth = isSameDay(startOfMonth(today), start);
    let forecast = expense;
    if (isCurrentMonth) {
      const elapsedDays = Math.max(1, today.getDate());
      const remainingDays = end.getDate() - elapsedDays;
      const avgDaily = expense / elapsedDays;
      forecast = expense + avgDaily * remainingDays;
    }

    return { income, expense, categoryBreakdown, dailyCumulative, forecast };
  }, [transactions, categories, currentDate, isLight]);

  const changeMonth = (offset: number) => {
    const newDate = new Date(currentDate);
    newDate.setMonth(newDate.getMonth() + offset);
    setCurrentDate(newDate);
  };

  useEffect(() => {
    const getAIPrediction = async () => {
      if (transactions.length > 0 && !isAnalyzing) {
        setIsAnalyzing(true);
        try {
          const result = await AIService.getSpendingForecast(
            transactions,
            stats.income,
            stats.expense,
            monthDisplay,
          );
          setAiResult(result);
        } catch (error) {
          console.error("AI Analysis failed:", error);
        } finally {
          setIsAnalyzing(false);
        }
      }
    };

    // Only fetch if it's the current month
    const start = startOfMonth(currentDate);
    const today = new Date();
    if (isSameDay(startOfMonth(today), start)) {
      getAIPrediction();
    } else {
      setAiResult(null);
    }
  }, [
    monthString,
    transactions,
    stats.income,
    stats.expense,
    currentDate,
    isAnalyzing,
    monthDisplay,
  ]);

  const calculateChange = (current: number, prev: number) => {
    if (prev === 0) return null;
    const change = ((current - prev) / prev) * 100;
    return change;
  };

  const chartConfig = {
    backgroundGradientFrom: "#121212",
    backgroundGradientFromOpacity: 0,
    backgroundGradientTo: "#121212",
    backgroundGradientToOpacity: 0,
    color: (opacity = 1) =>
      isLight
        ? `rgba(15, 23, 42, ${opacity})`
        : `rgba(255, 255, 255, ${opacity})`,
    strokeWidth: 2,
    barPercentage: 0.5,
    useShadowColorFromDataset: false,
    decimalPlaces: 0,
    labelColor: (opacity = 1) =>
      isLight
        ? `rgba(15, 23, 42, ${opacity * 0.4})`
        : `rgba(255, 255, 255, ${opacity * 0.4})`,
    fillShadowGradientFrom: "#5B7FFF",
    fillShadowGradientFromOpacity: 1,
    fillShadowGradientTo: "#5B7FFF",
    fillShadowGradientToOpacity: 0.2,
    propsForDots: {
      r: "0",
    },
  };

  const renderComparison = (change: number | null) => {
    if (change === null) return null;
    const isIncrease = change > 0;
    return (
      <View className="flex-row items-center mt-1">
        <Text
          className={`${isIncrease ? "text-red-400" : "text-green-400"} text-[9px] font-bold`}
        >
          {isIncrease ? "↑" : "↓"} {Math.abs(change).toFixed(1)}%
        </Text>
        <Text className={`${subTextColor} text-[9px] ml-1`}>
          {t("reports.vs_last_month")}
        </Text>
      </View>
    );
  };

  return (
    <ImageBackground
      source={getAppBackground(appTheme)}
      className="flex-1"
      resizeMode="cover"
    >
      <View className="flex-1 px-5 pt-[60px]">
        {/* Header */}
        <View className="flex-row items-center justify-between mb-6">
          <TouchableOpacity
            onPress={() => router.back()}
            className={`w-11 h-11 rounded-2xl ${isLight ? "bg-black/5" : "bg-white/10"} items-center justify-center border border-white/5`}
          >
            <ChevronLeft size={20} color={iconColor} />
          </TouchableOpacity>
          <Text className={`${textColor} text-xl font-black`}>
            {t("reports.title")}
          </Text>
          <View className="w-11" />
        </View>

        {/* Month Selector */}
        <View className="flex-row items-center justify-between mb-6 px-4">
          <TouchableOpacity onPress={() => changeMonth(-1)}>
            <ChevronLeft size={24} color={iconColor} />
          </TouchableOpacity>
          <Text className={`${textColor} text-lg font-black capitalize`}>
            {monthDisplay}
          </Text>
          <TouchableOpacity onPress={() => changeMonth(1)}>
            <ChevronRight size={24} color={iconColor} />
          </TouchableOpacity>
        </View>

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 40 }}
        >
          {/* Summary Cards */}
          <View className="flex-row gap-3 mb-6">
            <GlassCard
              className="flex-1 p-4 border border-white/5 bg-[#1E293B]/20"
              borderRadius={24}
            >
              <View className="w-8 h-8 rounded-full bg-green-500/20 items-center justify-center mb-2">
                <TrendingUp size={16} color="#4ADE80" />
              </View>
              <Text
                className={`${subTextColor} text-[10px] font-black uppercase mb-1 tracking-wider`}
              >
                {t("reports.total_income")}
              </Text>
              <Text
                className="text-[#4ADE80] text-xl font-black"
                numberOfLines={1}
              >
                {formatCurrency(stats.income)}
              </Text>
            </GlassCard>
            <GlassCard
              className="flex-1 p-4 border border-white/5 bg-[#1E293B]/20"
              borderRadius={24}
            >
              <View className="w-8 h-8 rounded-full bg-orange-500/20 items-center justify-center mb-2">
                <TrendingDown size={16} color="#FB923C" />
              </View>
              <Text
                className={`${subTextColor} text-[10px] font-black uppercase mb-1 tracking-wider`}
              >
                {t("reports.total_expense")}
              </Text>
              <Text
                className="text-[#FB923C] text-xl font-black"
                numberOfLines={1}
              >
                {formatCurrency(stats.expense)}
              </Text>
            </GlassCard>
          </View>

          {/* Dynamic Summary Card (Highlight curved left border) */}
          {stats.expense > 0 &&
            (() => {
              const expensePercentage =
                stats.income > 0 ? (stats.expense / stats.income) * 100 : 0;
              const expenseChange =
                prevStats.expense > 0
                  ? ((stats.expense - prevStats.expense) / prevStats.expense) *
                    100
                  : null;

              const rawText =
                stats.income > 0
                  ? t("reports.spending_summary_with_income", {
                      income: formatCurrency(stats.income),
                      expense: formatCurrency(stats.expense),
                      percent: expensePercentage.toFixed(1),
                    })
                  : t("reports.spending_summary_no_income", {
                      expense: formatCurrency(stats.expense),
                    });

              const regex =
                /(<income>.*?<\/income>|<expense>.*?<\/expense>|<percent>.*?<\/percent>)/g;
              const parts = rawText.split(regex);

              return (
                <GlassCard
                  className="mb-8 p-5 bg-[#0EA5E9]/5 border border-white/5 overflow-hidden"
                  borderRadius={24}
                >
                  {/* Curved left accent line that perfectly hugs the card border */}
                  <View
                    className="absolute left-0 top-0 bottom-0 w-1 bg-[#06B6D4]"
                    style={{
                      borderTopLeftRadius: 24,
                      borderBottomLeftRadius: 24,
                    }}
                  />

                  <Text
                    className={`${textColor} text-[13px] font-semibold leading-relaxed pl-1`}
                  >
                    {parts.map((part, index) => {
                      if (part.startsWith("<income>")) {
                        const content = part.replace(/<\/?income>/g, "");
                        return (
                          <Text
                            key={index}
                            className="font-black text-[#4ADE80]"
                          >
                            {content}
                          </Text>
                        );
                      }
                      if (part.startsWith("<expense>")) {
                        const content = part.replace(/<\/?expense>/g, "");
                        return (
                          <Text
                            key={index}
                            className="font-black text-[#FB923C]"
                          >
                            {content}
                          </Text>
                        );
                      }
                      if (part.startsWith("<percent>")) {
                        const content = part.replace(/<\/?percent>/g, "");
                        return (
                          <Text
                            key={index}
                            className="font-black text-[#06B6D4]"
                          >
                            {content}
                          </Text>
                        );
                      }
                      return part;
                    })}
                  </Text>

                  {expenseChange !== null && (
                    <View className="flex-row items-center gap-1.5 mt-3 pl-1">
                      {expenseChange > 0 ? (
                        <TrendingUp size={14} color="#F87171" />
                      ) : (
                        <TrendingDown size={14} color="#4ADE80" />
                      )}
                      <Text
                        className={`${
                          expenseChange > 0 ? "text-red-400" : "text-green-400"
                        } text-[11px] font-black`}
                      >
                        {expenseChange > 0 ? "Cao hơn" : "Thấp hơn"}{" "}
                        {Math.abs(expenseChange).toFixed(0)}%{" "}
                        {t("reports.vs_last_month")}
                      </Text>
                    </View>
                  )}
                </GlassCard>
              );
            })()}

          {/* Smart AI Forecast Banner */}
          {stats.expense > 0 && (
            <GlassCard
              className="mb-8 p-4 border border-white/5 bg-[#1E293B]/20"
              borderRadius={24}
            >
              <View className="flex-row items-start gap-3">
                <View className="w-10 h-10 rounded-2xl bg-indigo-500/20 items-center justify-center">
                  <Lightbulb size={20} color="#818CF8" />
                </View>
                <View className="flex-1">
                  <View className="flex-row justify-between items-center mb-1">
                    <Text
                      className={`${textColor} text-xs font-black uppercase tracking-wider`}
                    >
                      Wally AI Forecast
                    </Text>
                    <View className="bg-indigo-500/30 px-1.5 py-0.5 rounded-md border border-indigo-500/20">
                      <Text className="text-[7px] text-[#A5B4FC] font-black uppercase tracking-wider">
                        AI ACTIVE
                      </Text>
                    </View>
                  </View>

                  {isAnalyzing ? (
                    <Text
                      className={`${subTextColor} text-[11px] animate-pulse mt-1`}
                    >
                      {t("reports.ai_analyzing")}
                    </Text>
                  ) : (
                    <>
                      <Text
                        className={`${subTextColor} text-[11px] leading-relaxed mt-1 mb-2`}
                      >
                        {aiResult?.analysis || t("reports.forecast_desc")}
                      </Text>
                      <View className="flex-row items-baseline gap-1">
                        <Text className={`${textColor} text-xs opacity-60`}>
                          {t("reports.monthly_forecast")}:
                        </Text>
                        <Text className="text-indigo-400 text-lg font-black">
                          {formatCurrency(
                            aiResult?.forecastAmount || stats.forecast,
                          )}
                        </Text>
                      </View>

                      {aiResult?.insights && aiResult.insights.length > 0 && (
                        <View className="pt-3 border-t border-white/5 mt-3">
                          <Text
                            className={`${textColor} text-[10px] font-black uppercase mb-2 opacity-50 tracking-wider`}
                          >
                            {t("reports.ai_insights_title")}
                          </Text>
                          {aiResult.insights.map((insight, idx) => (
                            <View
                              key={idx}
                              className="flex-row items-start mb-1.5 gap-2"
                            >
                              <View className="w-1.5 h-1.5 rounded-full bg-indigo-500 mt-1.5" />
                              <Text
                                className={`${subTextColor} text-[10.5px] leading-relaxed`}
                              >
                                {insight}
                              </Text>
                            </View>
                          ))}
                        </View>
                      )}
                    </>
                  )}
                </View>
              </View>
            </GlassCard>
          )}

          {/* Expense Breakdown Pie Chart */}
          <View className="mb-4">
            <View className="flex-row items-center mb-4 gap-2.5 ml-1">
              <View className="w-8 h-8 rounded-xl bg-purple-500/10 items-center justify-center">
                <LucidePieChart size={16} color="#A855F7" />
              </View>
              <Text className={`${textColor} text-base font-black`}>
                {t("reports.spending_allocation", "Phân bổ chi tiêu")}
              </Text>
            </View>

            <GlassCard className="p-4" borderRadius={24}>
              {stats.categoryBreakdown.length > 0 ? (
                <>
                  <View className="items-center justify-center py-2">
                    <PieChart
                      data={stats.categoryBreakdown}
                      width={screenWidth - 40}
                      height={200}
                      chartConfig={chartConfig}
                      accessor="amount"
                      backgroundColor="transparent"
                      paddingLeft={(screenWidth / 5.2).toString()}
                      absolute
                      hasLegend={false}
                    />
                  </View>

                  {/* Premium Custom Legend: 2 columns grid */}
                  <View className="flex-row flex-wrap justify-between mt-4 px-2">
                    {stats.categoryBreakdown.map((item, index) => {
                      const percentage =
                        stats.expense > 0
                          ? (item.amount / stats.expense) * 100
                          : 0;
                      return (
                        <View
                          key={index}
                          className="w-[48%] flex-row items-center gap-2 mb-3"
                        >
                          <View
                            className="w-2.5 h-2.5 rounded-full"
                            style={{ backgroundColor: item.color }}
                          />
                          <Text
                            className={`${textColor} text-xs font-bold`}
                            numberOfLines={1}
                          >
                            {item.displayName} ({percentage.toFixed(0)}%)
                          </Text>
                        </View>
                      );
                    })}
                  </View>
                </>
              ) : (
                <View className="py-10 items-center">
                  <Text className={`${subTextColor} text-xs font-bold italic`}>
                    {t("reports.no_data")}
                  </Text>
                </View>
              )}
            </GlassCard>
          </View>

          {/* Trend Line Chart */}
          {stats.dailyCumulative.length > 0 && stats.expense > 0 && (
            <View className="mb-4">
              <View className="flex-row items-center mb-4 gap-2.5 ml-1">
                <View className="w-8 h-8 rounded-xl bg-[#06B6D4]/10 items-center justify-center">
                  <LucideLineChart size={16} color="#06B6D4" />
                </View>
                <Text className={`${textColor} text-base font-black`}>
                  {t("reports.spending_trend", "Xu hướng hàng ngày")}
                </Text>
              </View>

              <GlassCard className="p-4" borderRadius={24}>
                <LineChart
                  data={{
                    labels: [],
                    datasets: [
                      {
                        data: stats.dailyCumulative,
                        color: (opacity = 1) => `rgba(6, 182, 212, ${opacity})`,
                        strokeWidth: 3,
                      },
                    ],
                  }}
                  width={screenWidth - 80}
                  height={180}
                  chartConfig={{
                    ...chartConfig,
                    fillShadowGradientFrom: "#06B6D4",
                    fillShadowGradientFromOpacity: 0.4,
                    fillShadowGradientTo: "#06B6D4",
                    fillShadowGradientToOpacity: 0.02,
                  }}
                  bezier
                  style={{ marginLeft: -20 }}
                  withHorizontalLabels={false}
                  withInnerLines={false}
                  withDots={false}
                />
              </GlassCard>
            </View>
          )}

          {/* Detailed Category List */}
          <View className="mb-4">
            <View className="flex-row items-center mb-4 gap-2.5 ml-1">
              <View className="w-8 h-8 rounded-xl bg-[#FB923C]/10 items-center justify-center">
                <LucideList size={16} color="#FB923C" />
              </View>
              <Text className={`${textColor} text-base font-black`}>
                {t("reports.category_details", "Chi tiết danh mục")}
              </Text>
            </View>

            <GlassCard borderRadius={24} className="p-1 mb-6">
              {stats.categoryBreakdown.map((cat, index) => {
                const percentage =
                  stats.expense > 0 ? (cat.amount / stats.expense) * 100 : 0;
                return (
                  <View
                    key={cat.displayName}
                    className={`p-4 ${
                      index !== stats.categoryBreakdown.length - 1
                        ? isLight
                          ? "border-b border-black/5"
                          : "border-b border-white/5"
                        : ""
                    }`}
                  >
                    <View className="flex-row items-center justify-between mb-2">
                      <View className="flex-row items-center gap-3">
                        <View
                          className="w-10 h-10 rounded-2xl items-center justify-center"
                          style={{
                            backgroundColor: isLight
                              ? "#F1F5F9"
                              : "rgba(255, 255, 255, 0.08)",
                          }}
                        >
                          {getIcon(cat.icon || "HelpCircle", 20, cat.color)}
                        </View>
                        <View>
                          <Text className={`${textColor} text-sm font-black`}>
                            {cat.displayName}
                          </Text>
                        </View>
                      </View>
                      <Text className={`${textColor} text-sm font-black`}>
                        {formatCurrency(cat.amount)}
                      </Text>
                    </View>

                    {/* Progress Bar beautifully aligned under name/icon and amount */}
                    <View className="flex-row items-center pl-[52px]">
                      <View
                        className={`h-1.5 flex-1 rounded-full ${isLight ? "bg-black/5" : "bg-white/5"} overflow-hidden`}
                      >
                        <View
                          className="h-full rounded-full"
                          style={{
                            backgroundColor: cat.color,
                            width: `${percentage}%`,
                          }}
                        />
                      </View>
                    </View>
                  </View>
                );
              })}
              {stats.categoryBreakdown.length === 0 && (
                <View className="py-8 items-center">
                  <Text className={`${subTextColor} text-xs font-bold italic`}>
                    {t("reports.empty")}
                  </Text>
                </View>
              )}
            </GlassCard>
          </View>
        </ScrollView>
      </View>
    </ImageBackground>
  );
}

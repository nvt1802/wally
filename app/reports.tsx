import { GlassCard } from "@/components/ui/GlassCard";
import { useAccountStore } from "@/store/useAccountStore";
import { useCategoryStore } from "@/store/useCategoryStore";
import { useSettingsStore } from "@/store/useSettingsStore";
import { useTransactionStore } from "@/store/useTransactionStore";
import { getIcon } from "@/utils/icons";
import { getAppBackground, isLightTheme } from "@/utils/theme";
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameDay } from "date-fns";
import { vi } from "date-fns/locale";
import { useRouter } from "expo-router";
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  TrendingDown,
  TrendingUp,
} from "lucide-react-native";
import React, { useMemo, useState, useEffect } from "react";
import {
  Dimensions,
  ImageBackground,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { BarChart, PieChart } from "react-native-chart-kit";

const screenWidth = Dimensions.get("window").width;

export default function ReportsScreen() {
  const router = useRouter();
  const { transactions, fetchTransactions } = useTransactionStore();
  const { categories, fetchCategories } = useCategoryStore();
  const { appTheme } = useSettingsStore();

  const isLight = isLightTheme(appTheme);
  const textColor = isLight ? "text-slate-900" : "text-white";
  const subTextColor = isLight ? "text-slate-500" : "text-white/40";
  const iconColor = isLight ? "#0F172A" : "#FFFFFF";

  const [currentDate, setCurrentDate] = useState(new Date());

  const monthString = format(currentDate, "yyyy-MM");
  const monthDisplay = format(currentDate, "MMMM yyyy", { locale: vi });

  useEffect(() => {
    fetchTransactions(monthString);
    fetchCategories();
  }, [monthString]);

  const changeMonth = (offset: number) => {
    const newDate = new Date(currentDate);
    newDate.setMonth(newDate.getMonth() + offset);
    setCurrentDate(newDate);
  };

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
          name: cat.name,
          amount: total,
          color: cat.color,
          legendFontColor: isLight ? "#475569" : "#94A3B8",
          legendFontSize: 10,
          icon: cat.icon
        };
      })
      .filter((c) => c.amount > 0)
      .sort((a, b) => b.amount - a.amount);

    // Daily trend data
    const start = startOfMonth(currentDate);
    const end = endOfMonth(currentDate);
    const days = eachDayOfInterval({ start, end });
    
    const dailyData = days.map(day => {
      return transactions
        .filter(t => t.type === "expense" && isSameDay(new Date(t.date), day))
        .reduce((sum, t) => sum + t.amount, 0);
    });

    return { income, expense, categoryBreakdown, dailyData };
  }, [transactions, categories, currentDate, isLight]);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("vi-VN", {
      style: "currency",
      currency: "VND",
    }).format(amount);
  };

  const chartConfig = {
    backgroundGradientFrom: "#121212",
    backgroundGradientFromOpacity: 0,
    backgroundGradientTo: "#121212",
    backgroundGradientToOpacity: 0,
    color: (opacity = 1) =>
      isLight ? `rgba(15, 23, 42, ${opacity})` : `rgba(255, 255, 255, ${opacity})`,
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
            className={`w-10 h-10 rounded-full ${isLight ? "bg-black/5" : "bg-white/5"} items-center justify-center`}
          >
            <ArrowLeft size={20} color={iconColor} />
          </TouchableOpacity>
          <Text className={`${textColor} text-xl font-black`}>Báo cáo chi tiêu</Text>
          <View className="w-10" />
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

        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 40 }}>
          {/* Summary Cards */}
          <View className="flex-row gap-3 mb-6">
            <GlassCard className="flex-1 p-4" borderRadius={24}>
              <View className="w-8 h-8 rounded-full bg-green-500/20 items-center justify-center mb-2">
                <TrendingUp size={16} color="#4ADE80" />
              </View>
              <Text className={`${subTextColor} text-[10px] font-black uppercase mb-1`}>Tổng thu</Text>
              <Text className="text-green-400 text-lg font-black" numberOfLines={1}>
                {formatCurrency(stats.income)}
              </Text>
            </GlassCard>
            <GlassCard className="flex-1 p-4" borderRadius={24}>
              <View className="w-8 h-8 rounded-full bg-red-500/20 items-center justify-center mb-2">
                <TrendingDown size={16} color="#F87171" />
              </View>
              <Text className={`${subTextColor} text-[10px] font-black uppercase mb-1`}>Tổng chi</Text>
              <Text className="text-red-400 text-lg font-black" numberOfLines={1}>
                {formatCurrency(stats.expense)}
              </Text>
            </GlassCard>
          </View>

          {/* Expense Breakdown Pie Chart */}
          <GlassCard className="mb-6 p-4" borderRadius={24}>
            <Text className={`${subTextColor} text-[10px] font-black uppercase mb-4 tracking-widest`}>Phân bổ chi tiêu</Text>
            {stats.categoryBreakdown.length > 0 ? (
              <PieChart
                data={stats.categoryBreakdown}
                width={screenWidth - 80}
                height={200}
                chartConfig={chartConfig}
                accessor="amount"
                backgroundColor="transparent"
                paddingLeft="15"
                absolute
                hasLegend={true}
              />
            ) : (
              <View className="py-10 items-center">
                <Text className={`${subTextColor} text-xs font-bold italic`}>Không có dữ liệu chi tiêu trong tháng</Text>
              </View>
            )}
          </GlassCard>

          {/* Daily Trend Bar Chart */}
          {stats.expense > 0 && (
            <GlassCard className="mb-6 p-4" borderRadius={24}>
              <Text className={`${subTextColor} text-[10px] font-black uppercase mb-4 tracking-widest`}>Xu hướng hàng ngày</Text>
              <BarChart
                data={{
                  labels: [],
                  datasets: [{ data: stats.dailyData }]
                }}
                width={screenWidth - 80}
                height={180}
                yAxisLabel=""
                yAxisSuffix=""
                chartConfig={{
                  ...chartConfig,
                  barPercentage: 0.3,
                }}
                style={{ marginLeft: -20 }}
                withHorizontalLabels={false}
                withInnerLines={false}
                fromZero
              />
            </GlassCard>
          )}

          {/* Detailed Category List */}
          <Text className={`${textColor} text-sm font-black uppercase tracking-widest mb-4 opacity-60 ml-1`}>Chi tiết hạng mục</Text>
          <GlassCard borderRadius={24} className="p-2">
            {stats.categoryBreakdown.map((cat, index) => (
              <View 
                key={cat.name} 
                className={`flex-row items-center p-3 ${index !== stats.categoryBreakdown.length - 1 ? (isLight ? "border-b border-black/5" : "border-b border-white/5") : ""}`}
              >
                <View 
                  className="w-10 h-10 rounded-xl items-center justify-center mr-3"
                  style={{ backgroundColor: cat.color + "20" }}
                >
                  {getIcon(cat.icon || "HelpCircle", 20, cat.color)}
                </View>
                <View className="flex-1">
                  <Text className={`${textColor} text-sm font-bold`}>{cat.name}</Text>
                  <Text className={`${subTextColor} text-[10px]`}>
                    {((cat.amount / stats.expense) * 100).toFixed(1)}% tổng chi tiêu
                  </Text>
                </View>
                <Text className={`${textColor} font-black`}>
                  {formatCurrency(cat.amount).replace("₫", "")}
                </Text>
              </View>
            ))}
            {stats.categoryBreakdown.length === 0 && (
               <View className="py-6 items-center">
               <Text className={`${subTextColor} text-xs font-bold italic`}>Trống</Text>
             </View>
            )}
          </GlassCard>
        </ScrollView>
      </View>
    </ImageBackground>
  );
}

import { useTranslation } from "react-i18next";
import { Text, useWindowDimensions, View } from "react-native";
import { BarChart } from "react-native-chart-kit";
import { GlassCard } from "../ui/GlassCard";

interface WeeklySpendingChartProps {
  data: number[];
  labels: string[];
  isLight?: boolean;
}

export function WeeklySpendingChart({
  data,
  labels,
  isLight = false,
}: WeeklySpendingChartProps) {
  const { t } = useTranslation();
  const { width } = useWindowDimensions();

  // Restore to full width
  const containerWidth = width - 40;
  const cardPadding = 32;
  const chartWidth = containerWidth - cardPadding;

  const chartData = {
    labels: labels,
    datasets: [
      {
        data: data,
      },
    ],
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
    barPercentage: 0.6,
    useShadowColorFromDataset: false,
    decimalPlaces: 0,
    labelColor: (opacity = 1) =>
      isLight
        ? `rgba(15, 23, 42, ${opacity * 0.4})`
        : `rgba(255, 255, 255, ${opacity * 0.4})`,
    propsForLabels: {
      fontSize: 10,
      fontWeight: "bold",
    },
    fillShadowGradientFrom: isLight ? "#3B82F6" : "#5B7FFF",
    fillShadowGradientFromOpacity: 1,
    fillShadowGradientTo: isLight ? "#3B82F6" : "#5B7FFF",
    fillShadowGradientToOpacity: 0.3,
  };

  return (
    <GlassCard className="mb-6 p-4" intensity={isLight ? 70 : 40}>
      <Text
        className={`${isLight ? "text-slate-500" : "text-slate-400"} text-[10px] font-black uppercase tracking-widest mb-4`}
      >
        {t("dashboard.weekly_spending")}
      </Text>
      <View className="items-center justify-center">
        <BarChart
          data={chartData}
          width={chartWidth}
          height={180}
          yAxisLabel=""
          yAxisSuffix=""
          chartConfig={chartConfig}
          verticalLabelRotation={0}
          fromZero
          withInnerLines={false}
          showBarTops={false}
          withHorizontalLabels={false}
          style={{
            borderRadius: 16,
            paddingRight: 0,
            paddingLeft: 0,
          }}
        />
      </View>
    </GlassCard>
  );
}

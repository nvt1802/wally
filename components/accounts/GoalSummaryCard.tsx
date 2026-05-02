import { GlassCard } from "@/components/ui/GlassCard";
import { useSettingsStore } from "@/store/useSettingsStore";
import { formatCurrency } from "@/utils/format";
import { useThemeColors } from "@/utils/theme";
import { Target } from "lucide-react-native";
import React from "react";
import { useTranslation } from "react-i18next";
import { Text, TouchableOpacity, View } from "react-native";

interface GoalSummaryCardProps {
  totalTarget: number;
  totalCurrent: number;
  progress: number;
  count: number;
  onPress: () => void;
}

export const GoalSummaryCard: React.FC<GoalSummaryCardProps> = ({
  totalTarget,
  totalCurrent,
  progress,
  count,
  onPress,
}) => {
  const { t } = useTranslation();
  const { textColor, subTextColor } = useThemeColors();
  const { hideBalance } = useSettingsStore();

  return (
    <TouchableOpacity activeOpacity={0.9} onPress={onPress}>
      <GlassCard className="mb-8 p-6 overflow-hidden border-blue-500/10">
        <View className="flex-row justify-between items-start mb-6">
          <View>
            <Text
              className={`${subTextColor} text-[10px] font-black uppercase tracking-widest mb-1`}
            >
              {t("goals.summary_title")}
            </Text>
            <Text className={`${textColor} text-2xl font-black`}>
              {t("goals.goal_count", { count })}
            </Text>
          </View>
          <View className="w-10 h-10 rounded-full bg-blue-500/10 items-center justify-center">
            <Target size={20} color="#5B7FFF" />
          </View>
        </View>

        <View className="mb-2 flex-row justify-between items-end">
          <Text className={`${subTextColor} text-[10px] font-bold`}>
            {t("goals.overall_progress")}
          </Text>
          <Text className={`${textColor} text-sm font-black`}>
            {(progress * 100).toFixed(0)}%
          </Text>
        </View>
        <View className="h-2 w-full bg-black/5 rounded-full overflow-hidden">
          <View
            className="h-full bg-blue-500"
            style={{ width: `${progress * 100}%` }}
          />
        </View>

        <View className="flex-row justify-between mt-4 pt-4 border-t border-black/5">
          <View>
            <Text className={`${subTextColor} text-[8px] uppercase font-bold`}>
              {t("goals.accumulated")}
            </Text>
            <Text className={`${textColor} text-xs font-black`}>
              {formatCurrency(totalCurrent, hideBalance)}
            </Text>
          </View>
          <View className="items-end">
            <Text className={`${subTextColor} text-[8px] uppercase font-bold`}>
              {t("goals.total_target")}
            </Text>
            <Text className={`${textColor} text-xs font-black`}>
              {formatCurrency(totalTarget, hideBalance)}
            </Text>
          </View>
        </View>
      </GlassCard>
    </TouchableOpacity>
  );
};

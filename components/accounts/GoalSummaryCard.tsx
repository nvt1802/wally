import { GlassCard } from "@/components/ui/GlassCard";
import { useSettingsStore } from "@/store/useSettingsStore";
import { formatCurrency } from "@/utils/format";
import { useThemeColors } from "@/utils/theme";
import { LinearGradient } from "expo-linear-gradient";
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
  const { textColor, subTextColor, isLight } = useThemeColors();
  const { hideBalance } = useSettingsStore();

  return (
    <TouchableOpacity activeOpacity={0.9} onPress={onPress}>
      <GlassCard className="mb-8 p-0 overflow-hidden" borderRadius={32}>
        <LinearGradient
          colors={
            isLight ? ["#FFFFFF00", "#F0F9FF"] : ["#FFFFFF00", "#1E3A8A10"]
          }
          className="p-6"
        >
          <View className="flex-row justify-between items-start mb-6">
            <View className="flex-1">
              <View className="flex-row items-center gap-2 mb-2">
                <View className="w-6 h-6 rounded-xl bg-blue-500 items-center justify-center shadow-lg shadow-blue-500/50">
                  <Target size={14} color="white" strokeWidth={3} />
                </View>
                <Text
                  className={`${subTextColor} text-[10px] font-black uppercase tracking-[2px] opacity-60`}
                >
                  {t("goals.summary_title")}
                </Text>
              </View>
              <Text
                className={`${textColor} text-3xl font-black tracking-tight`}
              >
                {t("goals.goal_count", { count })}
              </Text>
            </View>
            <View className="items-end">
              <View
                className={`px-3 py-1.5 rounded-2xl ${isLight ? "bg-white shadow-sm" : "bg-white/10"} border border-white/10`}
              >
                <Text className={`${textColor} text-base font-black`}>
                  {(progress * 100).toFixed(0)}%
                </Text>
              </View>
              <Text
                className={`${subTextColor} text-[9px] font-bold uppercase tracking-widest mt-2 opacity-50`}
              >
                {t("goals.overall_progress")}
              </Text>
            </View>
          </View>

          <View className="mb-8">
            <View
              className={`h-4 w-full ${isLight ? "bg-black/5" : "bg-white/10"} rounded-full overflow-hidden p-[1.5px]`}
            >
              <LinearGradient
                colors={["#3B82F6", "#2563EB"]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                className="h-full rounded-full relative"
                style={{ width: `${Math.max(4, progress * 100)}%` }}
              >
                {/* Glow effect on the progress tip */}
                <View
                  className="absolute right-0 top-0 bottom-0 w-4 bg-white/30 rounded-full"
                  style={{
                    shadowColor: "#3B82F6",
                    shadowOffset: { width: 0, height: 0 },
                    shadowOpacity: 0.8,
                    shadowRadius: 10,
                  }}
                />
              </LinearGradient>
            </View>
          </View>

          <View className="flex-row justify-between items-center bg-black/5 rounded-2xl p-4 border border-black/5">
            <View>
              <Text
                className={`${subTextColor} text-[9px] uppercase font-black tracking-widest mb-1 opacity-50`}
              >
                {t("goals.accumulated")}
              </Text>
              <Text className={`${textColor} text-base font-black`}>
                {formatCurrency(totalCurrent, hideBalance)}
              </Text>
            </View>

            <View className="w-[1px] h-6 bg-black/10 mx-2" />

            <View className="items-end">
              <Text
                className={`${subTextColor} text-[9px] uppercase font-black tracking-widest mb-1 opacity-50`}
              >
                {t("goals.total_target")}
              </Text>
              <Text className={`${textColor} text-base font-black`}>
                {formatCurrency(totalTarget, hideBalance)}
              </Text>
            </View>
          </View>
        </LinearGradient>
      </GlassCard>
    </TouchableOpacity>
  );
};

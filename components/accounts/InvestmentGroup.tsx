import { GlassCard } from "@/components/ui/GlassCard";
import { useSettingsStore } from "@/store/useSettingsStore";
import { Account } from "@/types";
import { formatCurrency, getAssetTypeLabel } from "@/utils/format";
import { useThemeColors } from "@/utils/theme";
import { ChevronDown, ChevronUp, TrendingUp } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import React from "react";
import { Text, TouchableOpacity, View } from "react-native";
import { AccountCard } from "./AccountCard";

interface AssetGroup {
  type: string;
  accounts: Account[];
  totalQuantity: number;
  totalInitialValue: number;
  totalCurrentValue: number;
}

interface InvestmentGroupProps {
  group: AssetGroup;
  isExpanded: boolean;
  onToggle: (type: string) => void;
  onEditAccount: (account: Account) => void;
}

export const InvestmentGroup: React.FC<InvestmentGroupProps> = ({
  group,
  isExpanded,
  onToggle,
  onEditAccount,
}) => {
  const { t } = useTranslation();
  const { textColor, subTextColor } = useThemeColors();
  const { hideBalance } = useSettingsStore();

  const profit = group.totalCurrentValue - group.totalInitialValue;
  const profitPercent =
    (group.totalCurrentValue / group.totalInitialValue - 1) * 100;

  return (
    <View className="mb-6">
      <GlassCard className="mb-2 p-0 overflow-hidden" borderRadius={24}>
        <TouchableOpacity
          activeOpacity={0.7}
          onPress={() => onToggle(group.type)}
          className="p-4"
        >
          <View className="flex-row items-center justify-between mb-2">
            <View className="flex-row items-center gap-3">
              <View
                className="w-10 h-10 rounded-2xl items-center justify-center"
                style={{
                  backgroundColor:
                    group.type === "gold" ? "#EAB30820" : "#3B82F620",
                }}
              >
                <TrendingUp
                  size={20}
                  color={group.type === "gold" ? "#EAB308" : "#3B82F6"}
                />
              </View>
              <View>
                <Text className={`${textColor} text-lg font-black`}>
                  {t("common.total")} {t(`accounts.asset_${group.type}`)}
                </Text>
                <Text
                  className={`${subTextColor} text-[10px] font-bold uppercase tracking-wider`}
                >
                  {Number(group.totalQuantity).toFixed(2)}{" "}
                  {group.accounts[0]?.assetUnit || ""}
                </Text>
              </View>
            </View>
            <View className="items-end">
              <Text className={`${textColor} text-lg font-black`}>
                {formatCurrency(group.totalCurrentValue, hideBalance)}
              </Text>
              <View className="flex-row items-center gap-1">
                {isExpanded ? (
                  <ChevronUp
                    size={14}
                    color={
                      subTextColor === "text-slate-500" ? "#64748b" : "#94a3b8"
                    }
                  />
                ) : (
                  <ChevronDown
                    size={14}
                    color={
                      subTextColor === "text-slate-500" ? "#64748b" : "#94a3b8"
                    }
                  />
                )}
                <Text
                  className={`text-xs font-black ${profit >= 0 ? "text-green-400" : "text-red-400"}`}
                >
                  {profit >= 0 ? "+" : ""}
                  {formatCurrency(profit, hideBalance)} ({profitPercent.toFixed(1)}%)
                </Text>
              </View>
            </View>
          </View>
        </TouchableOpacity>

        {isExpanded && (
          <View className="pb-4">
            <View
              className={`h-[1px] w-full ${subTextColor === "text-slate-500" ? "bg-black/5" : "bg-white/5"} mb-2`}
            />
            <View className="px-2">
              {group.accounts.map((acc) => (
                <AccountCard
                  key={acc.id}
                  account={acc}
                  onPress={onEditAccount}
                  isSmall={true}
                  noCard={true}
                />
              ))}
            </View>
          </View>
        )}
      </GlassCard>
    </View>
  );
};

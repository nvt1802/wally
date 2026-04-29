import { GlassCard } from "@/components/ui/GlassCard";
import { useSettingsStore } from "@/store/useSettingsStore";
import { Account } from "@/types";
import { formatCurrency, getAssetTypeLabel } from "@/utils/format";
import { useThemeColors } from "@/utils/theme";
import { ChevronDown, ChevronUp } from "lucide-react-native";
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
  const { textColor, subTextColor } = useThemeColors();
  const { hideBalance } = useSettingsStore();

  const profit = group.totalCurrentValue - group.totalInitialValue;
  const profitPercent =
    (group.totalCurrentValue / group.totalInitialValue - 1) * 100;

  return (
    <View className="mb-6">
      <GlassCard className="mb-3 p-0">
        <TouchableOpacity
          activeOpacity={0.7}
          onPress={() => onToggle(group.type)}
          className="flex-row items-center justify-between p-4"
        >
          <View className="flex-row items-center gap-3">
            <View className="w-8 h-8 rounded-xl bg-blue-500/10 items-center justify-center">
              {isExpanded ? (
                <ChevronUp size={16} color="#3B82F6" />
              ) : (
                <ChevronDown size={16} color="#3B82F6" />
              )}
            </View>
            <View>
              <Text className={`${textColor} text-base font-black`}>
                {getAssetTypeLabel(group.type)}
              </Text>
              <Text className={`${subTextColor} text-[10px] font-bold`}>
                {group.accounts.length} danh mục • {group.totalQuantity}{" "}
                {group.accounts[0]?.assetUnit || ""}
              </Text>
            </View>
          </View>
          <View className="items-end">
            <Text className={`${textColor} text-lg font-black`}>
              {formatCurrency(group.totalCurrentValue, hideBalance)}
            </Text>
            <Text
              className={`text-[9px] font-bold ${profit >= 0 ? "text-green-400" : "text-red-400"}`}
            >
              {profit >= 0 ? "+" : ""}
              {formatCurrency(profit, hideBalance)} ({profitPercent.toFixed(1)}
              %)
            </Text>
          </View>
        </TouchableOpacity>
      </GlassCard>

      {isExpanded && (
        <View className="gap-1 pl-4">
          {group.accounts.map((acc) => (
            <AccountCard
              key={acc.id}
              account={acc}
              onPress={onEditAccount}
              isSmall={true}
            />
          ))}
        </View>
      )}
    </View>
  );
};

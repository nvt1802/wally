import { GlassCard } from "@/components/ui/GlassCard";
import { useSettingsStore } from "@/store/useSettingsStore";
import { Account } from "@/types";
import { formatCurrency } from "@/utils/format";
import { useThemeColors } from "@/utils/theme";
import { ChevronDown, ChevronUp, TrendingUp } from "lucide-react-native";
import React from "react";
import { useTranslation } from "react-i18next";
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
  onDeleteAccount?: (account: Account) => void;
}

export const InvestmentGroup: React.FC<InvestmentGroupProps> = ({
  group,
  isExpanded,
  onToggle,
  onEditAccount,
  onDeleteAccount,
}) => {
  const { t } = useTranslation();
  const { textColor, subTextColor, subText, isLight } = useThemeColors();
  const { hideBalance } = useSettingsStore();

  const profit = group.totalCurrentValue - group.totalInitialValue;
  const profitPercent =
    (group.totalCurrentValue / group.totalInitialValue - 1) * 100;

  return (
    <View className="mb-4">
      <GlassCard className="p-0 overflow-hidden" borderRadius={32}>
        <TouchableOpacity
          activeOpacity={0.7}
          onPress={() => onToggle(group.type)}
          className="p-5"
        >
          <View className="flex-row items-center justify-between mb-2">
            <View className="flex-row items-center gap-3">
              <View
                className="w-11 h-11 rounded-2xl items-center justify-center shadow-sm"
                style={{
                  backgroundColor:
                    group.type === "gold" ? "#EAB30815" : "#3B82F615",
                }}
              >
                <TrendingUp
                  size={24}
                  color={group.type === "gold" ? "#EAB308" : "#3B82F6"}
                />
              </View>
              <View>
                <Text className={`${textColor} text-[16px] font-black`}>
                  {t("common.total")} {t(`accounts.asset_${group.type}`)}
                </Text>
                <Text
                  className={`${subTextColor} text-[10px] font-black uppercase tracking-widest`}
                >
                  {Number(group.totalQuantity).toFixed(2)}{" "}
                  {group.accounts[0]?.assetUnit || ""}
                </Text>
              </View>
            </View>
            <View className="items-end">
              <Text className={`${textColor} text-[18px] font-black`}>
                {formatCurrency(group.totalCurrentValue, hideBalance)}
              </Text>
              <View className="flex-row items-center gap-1.5 mt-1">
                <View
                  className={`px-2 py-0.5 rounded-full ${profit >= 0 ? "bg-green-500/10" : "bg-red-500/10"}`}
                >
                  <Text
                    className={`text-[9px] font-black ${profit >= 0 ? "text-green-500" : "text-red-500"}`}
                  >
                    {profit >= 0 ? "+" : ""}
                    {profitPercent.toFixed(1)}%
                  </Text>
                </View>
                {isExpanded ? (
                  <ChevronUp size={14} color={subText} opacity={0.5} />
                ) : (
                  <ChevronDown size={14} color={subText} opacity={0.5} />
                )}
              </View>
            </View>
          </View>
        </TouchableOpacity>

        {isExpanded && (
          <View className="pb-2">
            <View
              className={`h-[1px] w-full ${isLight ? "bg-black/5" : "bg-white/5"} mb-2`}
            />
            <View className="px-1">
              {group.accounts.map((acc) => (
                <AccountCard
                  key={acc.id}
                  account={acc}
                  onPress={onEditAccount}
                  onDelete={onDeleteAccount}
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

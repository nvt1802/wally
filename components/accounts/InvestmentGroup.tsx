import { GlassCard } from "@/components/ui/GlassCard";
import { useSettingsStore } from "@/store/useSettingsStore";
import { Account } from "@/types";
import { formatCurrency } from "@/utils/format";
import { useThemeColors } from "@/utils/theme";
import {
  BarChart2,
  ChevronDown,
  ChevronUp,
  Coins,
  Home,
  TrendingUp,
} from "lucide-react-native";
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

  // Custom asset visual configurations
  const assetConfig = React.useMemo(() => {
    switch (group.type) {
      case "gold":
        return {
          color: "#EAB308",
          bgColor: "bg-yellow-500/10 border-yellow-500/20",
          icon: <Coins size={22} color="#EAB308" />,
          label: t("accounts.asset_gold", "Vàng"),
        };
      case "real-estate":
      case "real_estate":
        return {
          color: "#EF4444",
          bgColor: "bg-red-500/10 border-red-500/20",
          icon: <Home size={22} color="#EF4444" />,
          label: t("accounts.asset_real_estate", "Bất động sản"),
        };
      case "stock":
        return {
          color: "#3B82F6",
          bgColor: "bg-blue-500/10 border-blue-500/20",
          icon: <BarChart2 size={22} color="#3B82F6" />,
          label: t("accounts.asset_stock", "Chứng khoán"),
        };
      case "crypto":
        return {
          color: "#8B5CF6",
          bgColor: "bg-purple-500/10 border-purple-500/20",
          icon: <TrendingUp size={22} color="#8B5CF6" />,
          label: t("accounts.asset_crypto", "Tiền điện tử"),
        };
      default:
        return {
          color: "#64748B",
          bgColor: "bg-slate-500/10 border-slate-500/20",
          icon: <TrendingUp size={22} color="#64748B" />,
          label: t(`accounts.asset_${group.type}`, group.type),
        };
    }
  }, [group.type, t]);

  return (
    <View className="mb-3">
      <GlassCard className="p-0 overflow-hidden" borderRadius={28}>
        <TouchableOpacity
          activeOpacity={0.7}
          onPress={() => onToggle(group.type)}
          className="p-4"
        >
          <View className="flex-row items-center justify-between">
            <View
              className="flex-row items-center gap-3"
              style={{ flex: 1, flexShrink: 1 }}
            >
              <View
                className="w-10 h-10 rounded-2xl items-center justify-center shadow-sm"
                style={{
                  backgroundColor: assetConfig.color + "15",
                  flexShrink: 0,
                }}
              >
                {assetConfig.icon}
              </View>
              <View style={{ flex: 1, flexShrink: 1 }}>
                <Text
                  className={`${textColor} text-[15px] font-black`}
                  numberOfLines={1}
                  ellipsizeMode="tail"
                >
                  {t("common.total")} {assetConfig.label}
                </Text>
                <View className="flex-row flex-wrap items-center mt-0.5 gap-1.5">
                  <Text
                    className={`${subTextColor} text-[10px] font-bold uppercase tracking-wider opacity-60`}
                    numberOfLines={1}
                    ellipsizeMode="tail"
                  >
                    {Number(group.totalQuantity).toFixed(2)}{" "}
                    {group.accounts[0]?.assetUnit || ""}
                  </Text>
                  <Text
                    className={`${subTextColor} text-[10px] font-bold opacity-30`}
                  >
                    •
                  </Text>
                  <Text
                    className={`${subTextColor} text-[10px] font-bold opacity-60`}
                    numberOfLines={1}
                    ellipsizeMode="tail"
                  >
                    {t("accounts.purchase_cost")}{" "}
                    {formatCurrency(group.totalInitialValue, hideBalance)}
                  </Text>
                </View>
              </View>
            </View>
            <View
              className="items-end"
              style={{ flexShrink: 0, marginLeft: 8 }}
            >
              <Text className={`${textColor} text-[16px] font-black`}>
                {formatCurrency(group.totalCurrentValue, hideBalance)}
              </Text>
              <View className="flex-row items-center gap-1.5 mt-0.5">
                <View
                  className={`px-1.5 py-0.5 rounded ${profit >= 0 ? "bg-green-500/10" : "bg-red-500/10"}`}
                >
                  <Text
                    className={`text-[9px] font-black ${profit >= 0 ? "text-green-500" : "text-red-500"}`}
                  >
                    {profit >= 0 ? "+" : ""}
                    {profitPercent.toFixed(1)}%
                  </Text>
                </View>
                <Text
                  className={`text-[10px] font-bold ${profit >= 0 ? "text-green-500/80" : "text-red-500/80"}`}
                >
                  {profit >= 0 ? "+" : ""}
                  {formatCurrency(profit, hideBalance)}
                </Text>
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
              {group.accounts.map((acc, index) => (
                <React.Fragment key={acc.id}>
                  {index > 0 && (
                    <View
                      className={`h-[1px] mx-4 my-1 ${isLight ? "bg-black/5" : "bg-white/5"}`}
                    />
                  )}
                  <AccountCard
                    account={acc}
                    onPress={onEditAccount}
                    onDelete={onDeleteAccount}
                    isSmall={true}
                    noCard={true}
                  />
                </React.Fragment>
              ))}
            </View>
          </View>
        )}
      </GlassCard>
    </View>
  );
};

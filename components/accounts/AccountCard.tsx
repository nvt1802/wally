import { GlassCard } from "@/components/ui/GlassCard";
import { useSettingsStore } from "@/store/useSettingsStore";
import { Account } from "@/types";
import { formatCurrency, getAccountTypeLabel } from "@/utils/format";
import { getIcon } from "@/utils/icons";
import { useThemeColors } from "@/utils/theme";
import { format } from "date-fns";
import { useTranslation } from "react-i18next";
import React from "react";
import { Text, TouchableOpacity, View } from "react-native";

interface AccountCardProps {
  account: Account;
  onPress: (account: Account) => void;
  isSmall?: boolean;
  noCard?: boolean;
}

export const AccountCard: React.FC<AccountCardProps> = ({
  account,
  onPress,
  isSmall,
  noCard,
}) => {
  const { t } = useTranslation();
  const { textColor, subTextColor } = useThemeColors();
  const { hideBalance } = useSettingsStore();

  if (noCard) {
    return (
      <TouchableOpacity
        className={`flex-row items-center ${isSmall ? "p-3" : "p-4"}`}
        onPress={() => onPress(account)}
      >
        {isSmall && account.type === "investment" ? (
          <View className="flex-1 flex-row justify-between items-center">
            <View>
              <Text className={`${textColor} text-sm font-black mb-1`}>
                {format(
                  new Date(account.assetPurchaseDate || account.createdAt),
                  "dd/MM/yyyy",
                )}
              </Text>
              <Text className={`${subTextColor} text-[10px] font-bold`}>
                {t("accounts.asset_buy_price")}: {formatCurrency(account.assetPurchasePrice || 0)} /{" "}
                {account.assetUnit}
              </Text>
            </View>
            <View className="items-end">
              <Text className={`${textColor} text-base font-black mb-1`}>
                {formatCurrency(account.currentBalance, hideBalance)}
              </Text>
              <Text
                className={`text-[10px] font-black ${account.currentBalance - (account.initialBalance || 0) >= 0 ? "text-green-400" : "text-red-400"}`}
              >
                {account.currentBalance - (account.initialBalance || 0) >= 0
                  ? "+"
                  : ""}
                {formatCurrency(
                  account.currentBalance - (account.initialBalance || 0),
                  hideBalance,
                )}{" "}
                ({((account.currentBalance / (account.initialBalance || 1) - 1) * 100).toFixed(1)}
                %)
              </Text>
            </View>
          </View>
        ) : (
          <>
            <View
              className={`${isSmall ? "w-10 h-10" : "w-12 h-12"} rounded-2xl items-center justify-center mr-4`}
              style={{ backgroundColor: account.color + "10" }}
            >
              {getIcon(account.icon, isSmall ? 20 : 24, account.color)}
            </View>
            <View className="flex-1">
              <Text
                className={`${textColor} ${isSmall ? "text-sm" : "text-base"} font-bold mb-1`}
              >
                {account.name}
              </Text>
              <Text
                className={`${subTextColor} text-[10px] font-bold uppercase tracking-wider`}
              >
                {account.type === "savings" && account.bankName
                  ? account.bankName
                  : t(`accounts.type_${account.type}`)}
                {account.type === "savings" && account.interestRate
                  ? ` • ${account.interestRate}%`
                  : ""}
                {account.type === "savings" && account.term
                  ? ` • ${format(new Date(new Date(account.startDate || account.createdAt).setMonth(new Date(account.startDate || account.createdAt).getMonth() + Number(account.term))), "dd/MM/yyyy")}`
                  : ""}
                {account.type === "investment" && account.assetQuantity
                  ? ` • ${account.assetQuantity} ${account.assetUnit}`
                  : ""}
              </Text>
            </View>
            <View className="items-end">
              <Text
                className={`${textColor} ${isSmall ? "text-base" : "text-lg"} font-black`}
              >
                {formatCurrency(account.currentBalance, hideBalance)}
              </Text>
              {account.type === "savings" && (
                <Text className="text-[10px] font-black text-green-400">
                  +
                  {formatCurrency(
                    (() => {
                      const principal = Number(account.initialBalance || 0);
                      const rate = Number(account.interestRate || 0) / 100;
                      const termMonths = Number(account.term || 0);
                      const start = new Date(account.startDate || account.createdAt);
                      
                      // Tính ngày đáo hạn
                      const maturity = new Date(start);
                      maturity.setMonth(start.getMonth() + termMonths);
                      
                      // Tính số ngày thực tế trong kỳ hạn
                      const diffTime = maturity.getTime() - start.getTime();
                      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
                      
                      return principal * rate * (diffDays / 365);
                    })(),
                    hideBalance,
                  )}
                </Text>
              )}
            </View>
          </>
        )}
      </TouchableOpacity>
    );
  }

  return (
    <GlassCard className={`${isSmall ? "mb-2" : "mb-4"} p-0`}>
      <TouchableOpacity
        className={`flex-row items-center ${isSmall ? "p-3" : "p-4"}`}
        onPress={() => onPress(account)}
      >
        {isSmall && account.type === "investment" ? (
          <View className="flex-1 flex-row justify-between items-center">
            <View>
              <Text className={`${textColor} text-sm font-black mb-1`}>
                {format(
                  new Date(account.assetPurchaseDate || account.createdAt),
                  "dd/MM/yyyy",
                )}
              </Text>
              <Text className={`${subTextColor} text-[10px] font-bold`}>
                {t("accounts.asset_buy_price")}: {formatCurrency(account.assetPurchasePrice || 0)} /{" "}
                {account.assetUnit}
              </Text>
            </View>
            <View className="items-end">
              <Text className={`${textColor} text-base font-black mb-1`}>
                {formatCurrency(account.currentBalance, hideBalance)}
              </Text>
              <Text
                className={`text-[10px] font-black ${account.currentBalance - (account.initialBalance || 0) >= 0 ? "text-green-400" : "text-red-400"}`}
              >
                {account.currentBalance - (account.initialBalance || 0) >= 0
                  ? "+"
                  : ""}
                {formatCurrency(
                  account.currentBalance - (account.initialBalance || 0),
                  hideBalance,
                )}{" "}
                ({((account.currentBalance / (account.initialBalance || 1) - 1) * 100).toFixed(1)}
                %)
              </Text>
            </View>
          </View>
        ) : (
          <>
            <View
              className={`${isSmall ? "w-10 h-10" : "w-12 h-12"} rounded-2xl items-center justify-center mr-4`}
              style={{ backgroundColor: account.color + "10" }}
            >
              {getIcon(account.icon, isSmall ? 20 : 24, account.color)}
            </View>
            <View className="flex-1">
              <Text
                className={`${textColor} ${isSmall ? "text-sm" : "text-base"} font-bold mb-1`}
              >
                {account.name}
              </Text>
              <Text
                className={`${subTextColor} text-[10px] font-bold uppercase tracking-wider`}
              >
                {account.type === "savings" && account.bankName
                  ? account.bankName
                  : t(`accounts.type_${account.type}`)}
                {account.type === "savings" && account.interestRate
                  ? ` • ${account.interestRate}%`
                  : ""}
                {account.type === "savings" && account.term
                  ? ` • ${format(new Date(new Date(account.startDate || account.createdAt).setMonth(new Date(account.startDate || account.createdAt).getMonth() + Number(account.term))), "dd/MM/yyyy")}`
                  : ""}
                {account.type === "investment" && account.assetQuantity
                  ? ` • ${account.assetQuantity} ${account.assetUnit}`
                  : ""}
              </Text>
            </View>
            <View className="items-end">
              <Text
                className={`${textColor} ${isSmall ? "text-base" : "text-lg"} font-black`}
              >
                {formatCurrency(account.currentBalance, hideBalance)}
              </Text>
              {account.type === "savings" && (
                <Text className="text-[10px] font-black text-green-400">
                  +
                  {formatCurrency(
                    (() => {
                      const principal = Number(account.initialBalance || 0);
                      const rate = Number(account.interestRate || 0) / 100;
                      const termMonths = Number(account.term || 0);
                      const start = new Date(account.startDate || account.createdAt);
                      
                      // Tính ngày đáo hạn
                      const maturity = new Date(start);
                      maturity.setMonth(start.getMonth() + termMonths);
                      
                      // Tính số ngày thực tế trong kỳ hạn
                      const diffTime = maturity.getTime() - start.getTime();
                      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
                      
                      return principal * rate * (diffDays / 365);
                    })(),
                    hideBalance,
                  )}
                </Text>
              )}
            </View>
          </>
        )}
      </TouchableOpacity>
    </GlassCard>
  );
};

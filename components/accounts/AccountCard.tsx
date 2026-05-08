import { GlassCard } from "@/components/ui/GlassCard";
import { useAuthStore } from "@/store/useAuthStore";
import { useSettingsStore } from "@/store/useSettingsStore";
import { Account } from "@/types";
import { formatCurrency } from "@/utils/format";
import { getIcon } from "@/utils/icons";
import { useThemeColors } from "@/utils/theme";
import { format } from "date-fns";
import { Users } from "lucide-react-native";
import React from "react";
import { useTranslation } from "react-i18next";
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
  const { user } = useAuthStore();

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
                {t("accounts.asset_buy_price")}:{" "}
                {formatCurrency(account.assetPurchasePrice || 0, hideBalance)} /{" "}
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
                (
                {(
                  (account.currentBalance / (account.initialBalance || 1) - 1) *
                  100
                ).toFixed(1)}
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
              <View className="flex-row items-center mb-1">
                <Text
                  className={`${textColor} ${isSmall ? "text-sm" : "text-base"} font-bold`}
                >
                  {account.name}
                </Text>
                {account.walletId &&
                  account.ownerId &&
                  account.ownerId !== user?.uid && (
                    <View className="bg-blue-500/20 px-1.5 py-0.5 rounded-md ml-2 flex-row items-center">
                      <Users size={10} color="#60A5FA" />
                      <Text className="text-blue-400 text-[8px] font-bold uppercase ml-1">
                        {t("common.shared") || "Shared"}
                      </Text>
                    </View>
                  )}
              </View>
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
                      const start = new Date(
                        account.startDate || account.createdAt,
                      );

                      // Tính ngày đáo hạn
                      const maturity = new Date(start);
                      maturity.setMonth(start.getMonth() + termMonths);

                      // Tính số ngày thực tế trong kỳ hạn
                      const diffTime = maturity.getTime() - start.getTime();
                      const diffDays = Math.ceil(
                        diffTime / (1000 * 60 * 60 * 24),
                      );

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
                {t("accounts.asset_buy_price")}:{" "}
                {formatCurrency(account.assetPurchasePrice || 0, hideBalance)} /{" "}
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
                (
                {(
                  (account.currentBalance / (account.initialBalance || 1) - 1) *
                  100
                ).toFixed(1)}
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
              <View className="flex-row items-center mb-1">
                <Text
                  className={`${textColor} ${isSmall ? "text-sm" : "text-base"} font-bold`}
                >
                  {account.name}
                </Text>
                {account.walletId &&
                  account.ownerId &&
                  account.ownerId !== user?.uid && (
                    <View className="bg-blue-500/20 px-1.5 py-0.5 rounded-md ml-2 flex-row items-center">
                      <Users size={10} color="#60A5FA" />
                      <Text className="text-blue-400 text-[8px] font-bold uppercase ml-1">
                        {t("common.shared") || "Shared"}
                      </Text>
                    </View>
                  )}
              </View>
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
                      const start = new Date(
                        account.startDate || account.createdAt,
                      );

                      // Tính ngày đáo hạn
                      const maturity = new Date(start);
                      maturity.setMonth(start.getMonth() + termMonths);

                      // Tính số ngày thực tế trong kỳ hạn
                      const diffTime = maturity.getTime() - start.getTime();
                      const diffDays = Math.ceil(
                        diffTime / (1000 * 60 * 60 * 24),
                      );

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

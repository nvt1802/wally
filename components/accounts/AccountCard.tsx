import { GlassCard } from "@/components/ui/GlassCard";
import { useAuthStore } from "@/store/useAuthStore";
import { useSettingsStore } from "@/store/useSettingsStore";
import { Account } from "@/types";
import { formatCurrency } from "@/utils/format";
import { getIcon } from "@/utils/icons";
import { useThemeColors } from "@/utils/theme";
import { format } from "date-fns";
import { ChevronRight, Edit2, Trash2, Users } from "lucide-react-native";
import React from "react";
import { useTranslation } from "react-i18next";
import { Animated, Text, TouchableOpacity, View } from "react-native";
import { Swipeable } from "react-native-gesture-handler";

interface AccountCardProps {
  account: Account;
  onPress: (account: Account) => void;
  onDelete?: (account: Account) => void;
  isSmall?: boolean;
  noCard?: boolean;
}

export const AccountCard: React.FC<AccountCardProps> = ({
  account,
  onPress,
  onDelete,
  isSmall,
  noCard,
}) => {
  const { t } = useTranslation();
  const { textColor, subTextColor, subText } = useThemeColors();
  const { hideBalance } = useSettingsStore();
  const { user } = useAuthStore();
  const swipeableRef = React.useRef<Swipeable>(null);

  const renderRightActions = (
    progress: Animated.AnimatedInterpolation<number>,
    dragX: Animated.AnimatedInterpolation<number>,
  ) => {
    const trans = dragX.interpolate({
      inputRange: [-140, 0],
      outputRange: [0, 140],
      extrapolate: "clamp",
    });

    return (
      <View className="flex-row items-center h-full pr-4 pl-2">
        <Animated.View
          style={{
            transform: [{ translateX: trans }],
            flexDirection: "row",
            height: "80%", // Slightly smaller for better centered look
          }}
        >
          <TouchableOpacity
            onPress={() => {
              swipeableRef.current?.close();
              onPress(account);
            }}
            className="w-16 h-full bg-blue-500/80 rounded-2xl items-center justify-center mr-2 shadow-sm"
          >
            <Edit2 size={18} color="white" />
            <Text className="text-white text-[8px] font-black uppercase mt-1">
              {t("common.edit")}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => {
              swipeableRef.current?.close();
              onDelete?.(account);
            }}
            className="w-16 h-full bg-red-500/80 rounded-2xl items-center justify-center shadow-sm"
          >
            <Trash2 size={18} color="white" />
            <Text className="text-white text-[8px] font-black uppercase mt-1">
              {t("common.delete")}
            </Text>
          </TouchableOpacity>
        </Animated.View>
      </View>
    );
  };

  const renderContent = () => {
    if (isSmall && account.type === "investment") {
      return (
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
      );
    }

    return (
      <>
        <View
          className={`${isSmall ? "w-11 h-11" : "w-12 h-12"} rounded-2xl items-center justify-center mr-4 shadow-sm`}
          style={{ backgroundColor: account.color + "15" }}
        >
          {getIcon(account.icon, isSmall ? 22 : 24, account.color)}
        </View>
        <View className="flex-1">
          <View className="flex-row items-center mb-1">
            <Text
              className={`${textColor} ${isSmall ? "text-[15px]" : "text-[16px]"} font-black`}
              numberOfLines={1}
            >
              {account.name}
            </Text>
            {account.walletId &&
              account.ownerId &&
              account.ownerId !== user?.uid && (
                <View className="bg-blue-500/10 px-1.5 py-0.5 rounded-full ml-2 flex-row items-center border border-blue-500/10">
                  <Users size={10} color="#3B82F6" />
                </View>
              )}
          </View>
          <Text
            className={`${subTextColor} text-[10px] font-black uppercase tracking-widest`}
            numberOfLines={1}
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
        <View className="items-end mr-2">
          <Text
            className={`${textColor} ${isSmall ? "text-[16px]" : "text-[18px]"} font-black`}
          >
            {formatCurrency(account.currentBalance, hideBalance)}
          </Text>
          {account.type === "savings" && (
            <View className="bg-green-500/10 px-1.5 py-0.5 rounded-full mt-1">
              <Text className="text-[9px] font-black text-green-500">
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
            </View>
          )}
        </View>
        {!isSmall && <ChevronRight size={16} color={subText} opacity={0.3} />}
      </>
    );
  };

  const cardContent = (
    <View className={`flex-row items-center ${isSmall ? "p-3" : "p-4"}`}>
      {renderContent()}
    </View>
  );

  const swipeableContent = (
    <Swipeable
      ref={swipeableRef}
      renderRightActions={renderRightActions}
      friction={2}
      rightThreshold={40}
    >
      {cardContent}
    </Swipeable>
  );

  return (
    <View className={`${isSmall ? "mb-2" : "mb-4"}`}>
      {noCard ? (
        <View>{swipeableContent}</View>
      ) : (
        <GlassCard
          className="p-0 overflow-hidden"
          borderRadius={isSmall ? 24 : 28}
        >
          {swipeableContent}
        </GlassCard>
      )}
    </View>
  );
};

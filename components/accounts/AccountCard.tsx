import { GlassCard } from "@/components/ui/GlassCard";
import { useAuthStore } from "@/store/useAuthStore";
import { useSettingsStore } from "@/store/useSettingsStore";
import { Account } from "@/types";
import { formatCurrency } from "@/utils/format";
import { getIcon } from "@/utils/icons";
import { useThemeColors } from "@/utils/theme";
import { format } from "date-fns";
import { Check, ChevronRight, Edit2, Trash2, Users } from "lucide-react-native";
import React from "react";
import { useTranslation } from "react-i18next";
import { Animated, Text, TouchableOpacity, View } from "react-native";
import { Swipeable } from "react-native-gesture-handler";

interface AccountCardProps {
  account: Account;
  onPress: (account: Account) => void;
  onDelete?: (account: Account) => void;
  onSettle?: (account: Account) => void;
  isSmall?: boolean;
  noCard?: boolean;
}

export const AccountCard: React.FC<AccountCardProps> = ({
  account,
  onPress,
  onDelete,
  onSettle,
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
    const isSavings = account.type === "savings" && onSettle;
    const limit = isSavings ? -210 : -140;
    const trans = dragX.interpolate({
      inputRange: [limit, 0],
      outputRange: [0, -limit],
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
          {isSavings && (
            <TouchableOpacity
              onPress={() => {
                swipeableRef.current?.close();
                onSettle?.(account);
              }}
              className="w-16 h-full bg-green-500/80 rounded-2xl items-center justify-center mr-2 shadow-sm"
            >
              <Check size={18} color="white" />
              <Text className="text-white text-[8px] font-black uppercase mt-1">
                {t("accounts.btn_settle", "Tất toán")}
              </Text>
            </TouchableOpacity>
          )}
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
    const estimatedInterest = (() => {
      if (account.type !== "savings") return 0;
      const principal = Number(account.initialBalance || 0);
      const rate = Number(account.interestRate || 0) / 100;
      const termMonths = Number(account.term || 0);
      const start = new Date(account.startDate || account.createdAt);

      const maturity = new Date(start);
      maturity.setMonth(start.getMonth() + termMonths);

      const diffTime = maturity.getTime() - start.getTime();
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

      return principal * rate * (diffDays / 365);
    })();

    const savingsProgressInfo = (() => {
      if (account.type !== "savings" || !account.term || !account.startDate)
        return null;
      try {
        const start = new Date(account.startDate);
        const termMonths = Number(account.term);
        const maturity = new Date(start);
        maturity.setMonth(start.getMonth() + termMonths);

        const now = new Date();
        const totalTime = maturity.getTime() - start.getTime();
        const elapsedTime = now.getTime() - start.getTime();

        if (totalTime <= 0) return null;
        const pct = Math.min(Math.max(elapsedTime / totalTime, 0), 1);

        const daysRemaining = Math.max(
          0,
          Math.ceil(
            (maturity.getTime() - now.getTime()) / (1000 * 60 * 60 * 24),
          ),
        );

        return {
          percentage: pct,
          percentageText: `${Math.round(pct * 100)}%`,
          daysRemaining,
          startDateText: format(start, "dd/MM/yyyy"),
          maturityDateText: format(maturity, "dd/MM/yyyy"),
        };
      } catch (e) {
        console.error("Error calculating savings progress:", e);
        return null;
      }
    })();

    // 1. SMALL INVESTMENT CARD (inside group lists)
    if (isSmall && account.type === "investment") {
      const profit = account.currentBalance - (account.initialBalance || 0);
      const profitPercent =
        (account.currentBalance / (account.initialBalance || 1) - 1) * 100;

      return (
        <View className="flex-1 flex-row justify-between items-center">
          <View style={{ flex: 1, flexShrink: 1, marginRight: 8 }}>
            <Text
              className={`${textColor} text-[15px] font-black mb-1`}
              numberOfLines={1}
              ellipsizeMode="tail"
            >
              {account.name}
            </Text>
            <Text
              className={`${subTextColor} text-[10px] font-bold opacity-70`}
              numberOfLines={1}
              ellipsizeMode="tail"
            >
              {format(
                new Date(account.assetPurchaseDate || account.createdAt),
                "dd/MM/yyyy",
              )}
              {"  •  "}
              {account.assetQuantity
                ? `${account.assetQuantity} ${account.assetUnit}`
                : ""}
              {" x "}
              {formatCurrency(account.assetPurchasePrice || 0, hideBalance)}
            </Text>
          </View>
          <View className="items-end" style={{ flexShrink: 0 }}>
            <Text className={`${textColor} text-[16px] font-black mb-0.5`}>
              {formatCurrency(account.currentBalance, hideBalance)}
            </Text>
            <View className="flex-row items-center mt-0.5">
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
                className={`text-[10px] font-bold ml-1.5 ${profit >= 0 ? "text-green-500/80" : "text-red-500/80"}`}
              >
                {profit >= 0 ? "+" : ""}
                {formatCurrency(profit, hideBalance)}
              </Text>
            </View>
          </View>
        </View>
      );
    }

    // 2. STANDARD SAVINGS CARD (Certificate of Deposit style)
    if (account.type === "savings" && !isSmall) {
      const progressInfo = savingsProgressInfo;
      return (
        <View className="flex-1">
          {/* Top Row: Icon + Title + Balance */}
          <View className="flex-row items-center justify-between mb-3.5">
            <View
              className="flex-row items-center flex-1 mr-3"
              style={{ flexShrink: 1 }}
            >
              <View
                className="w-12 h-12 rounded-2xl items-center justify-center mr-4 shadow-sm"
                style={{ backgroundColor: account.color + "15" }}
              >
                {getIcon(account.icon, 24, account.color)}
              </View>
              <View style={{ flex: 1, flexShrink: 1 }}>
                <View className="flex-row items-center mb-1 flex-wrap gap-1">
                  <Text
                    className={`${textColor} text-[16px] font-black`}
                    numberOfLines={1}
                    ellipsizeMode="tail"
                  >
                    {account.name}
                  </Text>
                  <View className="bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/10">
                    <Text className="text-[9px] font-extrabold text-emerald-500">
                      {t("accounts.type_savings", "Tiết kiệm")}
                    </Text>
                  </View>
                </View>
                <Text
                  className={`${subTextColor} text-[10px] font-bold uppercase tracking-wider opacity-70`}
                  numberOfLines={1}
                  ellipsizeMode="tail"
                >
                  {account.bankName || "Ngân hàng"}
                </Text>
              </View>
            </View>
            <View className="items-end" style={{ flexShrink: 0 }}>
              <Text className={`${textColor} text-[18px] font-black`}>
                {formatCurrency(account.currentBalance, hideBalance)}
              </Text>
              <Text
                className={`${subTextColor} text-[8px] font-black uppercase tracking-wider opacity-50`}
              >
                Số tiền gốc
              </Text>
            </View>
          </View>

          {/* Divider */}
          <View
            className={`h-[1px] w-full ${subText === "#94A3B8" ? "bg-white/5" : "bg-black/5"} mb-3`}
          />

          {/* Details Row: Rate & Term & Estimated Interest */}
          <View className="flex-row justify-between items-center mb-3">
            <View className="flex-row gap-1.5">
              <View className="bg-emerald-500/5 px-2 py-0.5 rounded-lg border border-emerald-500/10">
                <Text className={`${textColor} text-[10px] font-black`}>
                  Lãi:{" "}
                  <Text className="text-emerald-500 font-black">
                    {account.interestRate}%/năm
                  </Text>
                </Text>
              </View>
              <View className="bg-blue-500/5 px-2 py-0.5 rounded-lg border border-blue-500/10">
                <Text className={`${textColor} text-[10px] font-black`}>
                  Hạn:{" "}
                  <Text className="text-blue-500 font-black">
                    {account.term}T
                  </Text>
                </Text>
              </View>
            </View>

            {estimatedInterest > 0 && (
              <View className="bg-emerald-500/10 px-2 py-0.5 rounded-lg border border-emerald-500/25 shadow-sm">
                <Text className="text-[10px] font-black text-emerald-500">
                  + Lãi: {formatCurrency(estimatedInterest, hideBalance)}
                </Text>
              </View>
            )}
          </View>

          {/* Progress Section */}
          {progressInfo && (
            <View className="mt-1">
              <View className="flex-row justify-between items-center mb-1">
                <Text
                  className={`${subTextColor} text-[9px] font-black uppercase tracking-wider opacity-50`}
                >
                  Tiến trình tích lũy
                </Text>
                <Text
                  className={`${textColor} text-[10px] font-black text-emerald-500`}
                >
                  {progressInfo.percentageText} ({progressInfo.daysRemaining}{" "}
                  ngày còn lại)
                </Text>
              </View>
              <View className="h-1.5 w-full rounded-full bg-slate-200/10 dark:bg-white/5 overflow-hidden flex-row">
                <View
                  style={{ width: `${progressInfo.percentage * 100}%` }}
                  className="h-full bg-emerald-500 rounded-full"
                />
              </View>
              <View className="flex-row justify-between mt-1">
                <Text
                  className={`${subTextColor} text-[8px] font-bold opacity-45`}
                >
                  Bắt đầu: {progressInfo.startDateText}
                </Text>
                <Text
                  className={`${subTextColor} text-[8px] font-bold opacity-45`}
                >
                  Đáo hạn: {progressInfo.maturityDateText}
                </Text>
              </View>
            </View>
          )}
        </View>
      );
    }

    // 3. STANDARD INVESTMENT CARD
    if (account.type === "investment" && !isSmall) {
      const profit = account.currentBalance - (account.initialBalance || 0);
      const profitPercent =
        (account.currentBalance / (account.initialBalance || 1) - 1) * 100;

      return (
        <View className="flex-1">
          {/* Top Row: Icon + Title + Balance */}
          <View className="flex-row items-center justify-between mb-1">
            <View
              className="flex-row items-center flex-1 mr-3"
              style={{ flexShrink: 1 }}
            >
              <View
                className="w-12 h-12 rounded-2xl items-center justify-center mr-4 shadow-sm"
                style={{ backgroundColor: account.color + "15" }}
              >
                {getIcon(account.icon, 24, account.color)}
              </View>
              <View style={{ flex: 1, flexShrink: 1 }}>
                <View className="flex-row items-center mb-1 flex-wrap gap-1">
                  <Text
                    className={`${textColor} text-[16px] font-black`}
                    numberOfLines={1}
                    ellipsizeMode="tail"
                  >
                    {account.name}
                  </Text>
                  <View className="bg-yellow-500/10 px-2 py-0.5 rounded-full border border-yellow-500/10">
                    <Text className="text-[9px] font-extrabold text-yellow-500">
                      {t(
                        `accounts.asset_${account.assetType || "other"}`,
                        "Tích lũy",
                      )}
                    </Text>
                  </View>
                </View>
                <Text
                  className={`${subTextColor} text-[10px] font-bold uppercase tracking-wider opacity-70`}
                  numberOfLines={1}
                  ellipsizeMode="tail"
                >
                  {account.assetQuantity
                    ? `${account.assetQuantity} ${account.assetUnit}`
                    : ""}
                  {" x "}
                  {formatCurrency(account.assetPurchasePrice || 0, hideBalance)}
                </Text>
              </View>
            </View>
            <View className="items-end" style={{ flexShrink: 0 }}>
              <Text className={`${textColor} text-[18px] font-black`}>
                {formatCurrency(account.currentBalance, hideBalance)}
              </Text>
              <View className="flex-row items-center mt-1">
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
                  className={`text-[10px] font-bold ml-1.5 ${profit >= 0 ? "text-green-500/80" : "text-red-500/80"}`}
                >
                  {profit >= 0 ? "+" : ""}
                  {formatCurrency(profit, hideBalance)}
                </Text>
              </View>
            </View>
          </View>
        </View>
      );
    }

    // 4. STANDARD/SMALL CONSUMER ACCOUNTS (cash, bank, e-wallet) OR FALLBACK
    const badgeStyle = (() => {
      switch (account.type) {
        case "cash":
          return {
            bg: "bg-blue-500/10 border-blue-500/10",
            text: "text-blue-500",
            label: "Tiền mặt",
          };
        case "bank":
          return {
            bg: "bg-indigo-500/10 border-indigo-500/10",
            text: "text-indigo-500",
            label: "Ngân hàng",
          };
        case "e-wallet":
          return {
            bg: "bg-purple-500/10 border-purple-500/10",
            text: "text-purple-500",
            label: "Ví điện tử",
          };
        case "savings":
          return {
            bg: "bg-emerald-500/10 border-emerald-500/10",
            text: "text-emerald-500",
            label: "Tiết kiệm",
          };
        case "investment":
          return {
            bg: "bg-yellow-500/10 border-yellow-500/10",
            text: "text-yellow-500",
            label: "Tích lũy",
          };
        default:
          return {
            bg: "bg-slate-500/10 border-slate-500/10",
            text: "text-slate-500",
            label: "Tài khoản",
          };
      }
    })();

    return (
      <>
        <View
          className={`${isSmall ? "w-11 h-11" : "w-12 h-12"} rounded-2xl items-center justify-center mr-4 shadow-sm`}
          style={{ backgroundColor: account.color + "15" }}
        >
          {getIcon(account.icon, isSmall ? 22 : 24, account.color)}
        </View>
        <View className="flex-1" style={{ flexShrink: 1, marginRight: 8 }}>
          <View className="flex-row items-center mb-1 flex-wrap gap-1.5">
            <Text
              className={`${textColor} ${isSmall ? "text-[15px]" : "text-[16px]"} font-black`}
              numberOfLines={1}
              ellipsizeMode="tail"
            >
              {account.name}
            </Text>
            <View
              className={`${badgeStyle.bg} px-1.5 py-0.5 rounded-full border`}
            >
              <Text className={`text-[8px] font-extrabold ${badgeStyle.text}`}>
                {badgeStyle.label}
              </Text>
            </View>
            {account.walletId &&
              account.ownerId &&
              account.ownerId !== user?.uid && (
                <View className="bg-blue-500/10 px-1.5 py-0.5 rounded-full ml-1 flex-row items-center border border-blue-500/10">
                  <Users size={10} color="#3B82F6" />
                </View>
              )}
          </View>
          <Text
            className={`${subTextColor} text-[10px] font-bold uppercase tracking-wider opacity-70`}
            numberOfLines={1}
            ellipsizeMode="tail"
          >
            {account.type === "savings"
              ? `${account.bankName || t("accounts.type_savings")}  •  Hạn: ${account.term}T  •  Lãi: ${account.interestRate}%`
              : account.type === "investment" && account.assetQuantity
                ? `${t(`accounts.type_${account.type}`)}  •  ${account.assetQuantity} ${account.assetUnit}`
                : t(`accounts.type_${account.type}`)}
          </Text>
        </View>
        <View className="items-end mr-2" style={{ flexShrink: 0 }}>
          <Text
            className={`${textColor} ${isSmall ? "text-[16px]" : "text-[18px]"} font-black`}
          >
            {formatCurrency(account.currentBalance, hideBalance)}
          </Text>
          {account.type === "savings" && estimatedInterest > 0 && (
            <View className="bg-emerald-500/10 px-2 py-0.5 rounded-full mt-1.5 flex-row items-center border border-emerald-500/10">
              <Text className="text-[9px] font-extrabold text-emerald-500">
                + Lãi: {formatCurrency(estimatedInterest, hideBalance)}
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

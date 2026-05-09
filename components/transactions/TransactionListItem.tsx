import { Transaction } from "@/types";
import { formatCurrency } from "@/utils/format";
import { getIcon } from "@/utils/icons";
import { format } from "date-fns";
import * as Haptics from "expo-haptics";
import { ArrowLeftRight, Edit2, Trash2, Users } from "lucide-react-native";
import { memo, useRef } from "react";
import { Animated, Text, TouchableOpacity, View } from "react-native";
import { Swipeable } from "react-native-gesture-handler";

interface TransactionListItemProps {
  item: Transaction;
  category: any;
  account: any;
  toAccount: any;
  isLast: boolean;
  isLight: boolean;
  textColor: string;
  subTextColor: string;
  hideBalance: boolean;
  userUid?: string;
  t: (key: string) => string;
  onDelete: (id: string) => void;
  onEdit: (id: string) => void;
}

export const TransactionListItem = memo(
  ({
    item,
    category,
    account,
    toAccount,
    isLast,
    isLight,
    textColor,
    subTextColor,
    hideBalance,
    userUid,
    t,
    onDelete,
    onEdit,
  }: TransactionListItemProps) => {
    const swipeableRef = useRef<Swipeable>(null);

    const renderRightActions = (
      progress: Animated.AnimatedInterpolation<number>,
      dragX: Animated.AnimatedInterpolation<number>,
    ) => {
      const trans = dragX.interpolate({
        inputRange: [-120, 0],
        outputRange: [0, 120],
        extrapolate: "clamp",
      });

      return (
        <View className="flex-row items-center h-full pr-2 pl-1">
          <Animated.View
            style={{
              transform: [{ translateX: trans }],
              flexDirection: "row",
              height: "75%",
            }}
          >
            <TouchableOpacity
              onPress={() => {
                Haptics.selectionAsync();
                swipeableRef.current?.close();
                onEdit(item.id);
              }}
              className="w-14 h-full bg-blue-500/80 rounded-2xl items-center justify-center mr-2"
            >
              <Edit2 size={16} color="white" />
              <Text className="text-white text-[7px] font-black uppercase mt-1">
                {t("common.edit")}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                swipeableRef.current?.close();
                onDelete(item.id);
              }}
              className="w-14 h-full bg-red-500/80 rounded-2xl items-center justify-center"
            >
              <Trash2 size={16} color="white" />
              <Text className="text-white text-[7px] font-black uppercase mt-1">
                {t("common.delete")}
              </Text>
            </TouchableOpacity>
          </Animated.View>
        </View>
      );
    };

    return (
      <Swipeable
        ref={swipeableRef}
        renderRightActions={renderRightActions}
        friction={2}
        rightThreshold={40}
      >
        <TouchableOpacity
          onPress={() => {
            Haptics.selectionAsync();
          }}
          activeOpacity={0.7}
          className={`flex-row items-center p-3.5 bg-transparent ${!isLast ? `border-b ${isLight ? "border-black/5" : "border-white/5"}` : ""}`}
        >
          <View
            className="w-11 h-11 rounded-2xl items-center justify-center mr-4"
            style={{ backgroundColor: (category?.color || "#5B7FFF") + "15" }}
          >
            {item.type === "transfer" ? (
              <ArrowLeftRight size={22} color="#3498DB" />
            ) : (
              getIcon(
                category?.icon || "HelpCircle",
                22,
                category?.color || (isLight ? "#000" : "#fff"),
              )
            )}
          </View>

          <View className="flex-1">
            <Text
              className={`${textColor} text-[14px] font-bold mb-0.5`}
              numberOfLines={1}
            >
              {item.note ||
                (item.type === "transfer"
                  ? t("transactions.transfer")
                  : category?.name)}
            </Text>
            <View className="flex-row items-center gap-1.5">
              <Text className={`${subTextColor} text-[10px] font-medium`}>
                {item.type === "transfer"
                  ? `${account?.name}${account?.walletId && account?.ownerId !== userUid ? " (S)" : ""} → ${toAccount?.name}${toAccount?.walletId && toAccount?.ownerId !== userUid ? " (S)" : ""}`
                  : account?.name}
                {" • "}
                {format(new Date(item.date), "HH:mm")}
              </Text>
              {account?.walletId && account?.ownerId !== userUid && (
                <Users size={8} color="#60A5FA" />
              )}
            </View>
          </View>

          <View className="items-end">
            <Text
              className={`text-[15px] font-black ${item.type === "income" ? "text-green-500" : item.type === "expense" ? "text-red-500" : "text-blue-500"}`}
            >
              {item.type === "income"
                ? "+"
                : item.type === "expense"
                  ? "-"
                  : ""}
              {formatCurrency(item.amount, hideBalance).replace("₫", "")}
            </Text>
            <Text
              className={`${subTextColor} text-[8px] font-black uppercase tracking-wider`}
            >
              VND
            </Text>
          </View>
        </TouchableOpacity>
      </Swipeable>
    );
  },
);

TransactionListItem.displayName = "TransactionListItem";

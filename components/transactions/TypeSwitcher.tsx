import * as Haptics from "expo-haptics";
import { ArrowRightLeft, TrendingDown, TrendingUp } from "lucide-react-native";
import React from "react";
import { Text, TouchableOpacity, View } from "react-native";

interface TypeSwitcherProps {
  transactionType: "expense" | "income" | "transfer";
  onTypeChange: (type: "expense" | "income" | "transfer") => void;
  isLight: boolean;
  noPadding?: boolean;
}

export const TypeSwitcher: React.FC<TypeSwitcherProps> = ({
  transactionType,
  onTypeChange,
  isLight,
  noPadding,
}) => {
  const getTypeColor = (type: string) => {
    switch (type) {
      case "expense":
        return "#EF4444";
      case "income":
        return "#10B981";
      case "transfer":
        return "#3B82F6";
      default:
        return "#3B82F6";
    }
  };

  return (
    <View className={`${noPadding ? "" : "px-6"} mb-5`}>
      <View
        className={`flex-row p-1 rounded-[22px] ${isLight ? "bg-black/5" : "bg-white/5"}`}
        style={{
          borderWidth: 1,
          borderColor: isLight ? "rgba(0,0,0,0.02)" : "rgba(255,255,255,0.05)",
        }}
      >
        {(["expense", "income", "transfer"] as const).map((type) => {
          const isActive = transactionType === type;
          let Icon = TrendingDown;
          if (type === "income") Icon = TrendingUp;
          if (type === "transfer") Icon = ArrowRightLeft;

          return (
            <TouchableOpacity
              key={type}
              activeOpacity={0.8}
              style={{
                flex: 1,
                flexDirection: "row",
                gap: 4,
                paddingVertical: 7,
                borderRadius: 16,
                alignItems: "center",
                justifyContent: "center",
                backgroundColor: isActive
                  ? isLight
                    ? "white"
                    : "rgba(255,255,255,0.15)"
                  : "transparent",
              }}
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                onTypeChange(type);
              }}
            >
              <Icon
                size={11}
                color={
                  isActive
                    ? getTypeColor(type)
                    : isLight
                      ? "rgba(0,0,0,0.3)"
                      : "rgba(255,255,255,0.3)"
                }
              />
              <Text
                style={{
                  fontSize: 8,
                  fontWeight: "900",
                  color: isActive
                    ? isLight
                      ? "#0F172A"
                      : "#FFFFFF"
                    : isLight
                      ? "rgba(15,23,42,0.4)"
                      : "rgba(255,255,255,0.4)",
                  textTransform: "uppercase",
                  letterSpacing: 0.8,
                }}
              >
                {type === "expense"
                  ? "Chi"
                  : type === "income"
                    ? "Thu"
                    : "Chuyển"}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
};

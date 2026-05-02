import { Plus, StickyNote } from "lucide-react-native";
import React from "react";
import { useTranslation } from "react-i18next";
import { Text, TouchableOpacity, View } from "react-native";

interface SubmitButtonProps {
  isEditing: boolean;
  transactionType: "expense" | "income" | "transfer";
  onPress: () => void;
}

export const SubmitButton: React.FC<SubmitButtonProps> = ({
  isEditing,
  transactionType,
  onPress,
}) => {
  const { t } = useTranslation();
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
    <TouchableOpacity
      activeOpacity={0.9}
      onPress={onPress}
      className="shadow-xl shadow-blue-500/30"
    >
      <View
        className="py-4 rounded-[22px] items-center justify-center flex-row gap-2"
        style={{ backgroundColor: getTypeColor(transactionType) }}
      >
        <Text className="text-white text-base font-black uppercase tracking-[2px]">
          {isEditing
            ? t("transactions.update_transaction_btn")
            : t("transactions.save_transaction")}
        </Text>
        <View className="w-6 h-6 rounded-full bg-white/20 items-center justify-center">
          {isEditing ? (
            <StickyNote size={14} color="white" strokeWidth={4} />
          ) : (
            <Plus size={14} color="white" strokeWidth={4} />
          )}
        </View>
      </View>
    </TouchableOpacity>
  );
};

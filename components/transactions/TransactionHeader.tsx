import React from "react";
import { Text, View } from "react-native";

interface TransactionHeaderProps {
  isEditing: boolean;
  textColor: string;
  subTextColor: string;
}

export const TransactionHeader: React.FC<TransactionHeaderProps> = ({
  isEditing,
  textColor,
  subTextColor,
}) => {
  return (
    <View className="px-6 mb-5 flex-row justify-between items-end">
      <View>
        <Text className={`${textColor} text-3xl font-black tracking-tight`}>
          {isEditing ? "Chỉnh sửa" : "Ghi chép"}
        </Text>
        <View className="flex-row items-center gap-2 mt-0.5">
          <View
            className={`w-1 h-1 rounded-full ${isEditing ? "bg-orange-500" : "bg-blue-500"}`}
          />
          <Text
            className={`${subTextColor} text-[9px] font-black uppercase tracking-[1.5px]`}
          >
            {isEditing ? "Update Transaction" : "New Transaction"}
          </Text>
        </View>
      </View>
    </View>
  );
};

import { Scan } from "lucide-react-native";
import React from "react";
import { Text, TouchableOpacity, View } from "react-native";

interface TransactionHeaderProps {
  isEditing: boolean;
  textColor: string;
  subTextColor: string;
  onScanPress?: () => void;
}

export const TransactionHeader: React.FC<TransactionHeaderProps> = ({
  isEditing,
  textColor,
  subTextColor,
  onScanPress,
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

      {!isEditing && onScanPress && (
        <TouchableOpacity
          onPress={onScanPress}
          className="w-10 h-10 items-center justify-center rounded-full bg-blue-500/10 border border-blue-500/20"
        >
          <Scan size={20} color="#3B82F6" />
        </TouchableOpacity>
      )}
    </View>
  );
};

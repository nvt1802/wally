import { Mic, Scan } from "lucide-react-native";
import React from "react";
import { useTranslation } from "react-i18next";
import { ActivityIndicator, Text, TouchableOpacity, View } from "react-native";

interface TransactionHeaderProps {
  isEditing: boolean;
  textColor: string;
  subTextColor: string;
  onScanPress?: () => void;
  onVoicePress?: () => void;
  isProcessingVoice?: boolean;
}

export const TransactionHeader: React.FC<TransactionHeaderProps> = ({
  isEditing,
  textColor,
  subTextColor,
  onScanPress,
  onVoicePress,
  isProcessingVoice,
}) => {
  const { t } = useTranslation();
  return (
    <View className="px-6 mb-5 flex-row justify-between items-end">
      <View>
        <Text className={`${textColor} text-3xl font-black tracking-tight`}>
          {isEditing
            ? t("transactions.header_edit")
            : t("transactions.header_add")}
        </Text>
        <View className="flex-row items-center gap-2 mt-0.5">
          <View
            className={`w-1 h-1 rounded-full ${isEditing ? "bg-orange-500" : "bg-blue-500"}`}
          />
          <Text
            className={`${subTextColor} text-[9px] font-black uppercase tracking-[1.5px]`}
          >
            {isEditing
              ? t("transactions.update_transaction")
              : t("transactions.new_transaction")}
          </Text>
        </View>
      </View>

      {!isEditing && (onScanPress || onVoicePress) && (
        <View className="flex-row gap-2">
          {onVoicePress && (
            <TouchableOpacity
              onPress={onVoicePress}
              disabled={isProcessingVoice}
              className={`w-10 h-10 items-center justify-center rounded-full ${isProcessingVoice ? "bg-indigo-500/20" : "bg-indigo-500/10"} border border-indigo-500/20`}
            >
              {isProcessingVoice ? (
                <ActivityIndicator size="small" color="#6366F1" />
              ) : (
                <Mic size={20} color="#6366F1" />
              )}
            </TouchableOpacity>
          )}
          {onScanPress && (
            <TouchableOpacity
              onPress={onScanPress}
              className="w-10 h-10 items-center justify-center rounded-full bg-blue-500/10 border border-blue-500/20"
            >
              <Scan size={20} color="#3B82F6" />
            </TouchableOpacity>
          )}
        </View>
      )}
    </View>
  );
};

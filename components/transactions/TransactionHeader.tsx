import { useThemeColors } from "@/utils/theme";
import { Mic, Plus, Scan } from "lucide-react-native";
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
  const { primary, isLight } = useThemeColors();

  if (isEditing) return null;

  return (
    <View className="px-6 mb-8 flex-row justify-between items-end">
      <View className="flex-row items-center gap-3">
        <View
          className={`w-10 h-10 rounded-2xl ${isLight ? "bg-black/5" : "bg-white/10"} items-center justify-center`}
        >
          <Plus size={22} color={primary} />
        </View>
        <View>
          <Text className={`${textColor} text-3xl font-black tracking-tight`}>
            {t("transactions.header_add")}
          </Text>
          <Text
            className={`${subTextColor} text-[10px] font-black uppercase tracking-[3px]`}
          >
            {t("transactions.new_transaction")}
          </Text>
        </View>
      </View>

      {(onScanPress || onVoicePress) && (
        <View className="flex-row gap-2 mb-1">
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

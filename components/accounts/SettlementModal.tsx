import { Button } from "@/components/ui/Button";
import { useThemeColors } from "@/utils/theme";
import React from "react";
import { useTranslation } from "react-i18next";
import { Modal, Text, TextInput, TouchableOpacity, View } from "react-native";

interface SettlementModalProps {
  visible: boolean;
  onClose: () => void;
  onConfirm: () => void;
  amount: string;
  onAmountChange: (text: string) => void;
}

export const SettlementModal: React.FC<SettlementModalProps> = ({
  visible,
  onClose,
  onConfirm,
  amount,
  onAmountChange,
}) => {
  const { t } = useTranslation();
  const { textColor, subTextColor, isLight, borderColor, bgColor } =
    useThemeColors();

  return (
    <Modal
      animationType="fade"
      transparent={true}
      visible={visible}
      onRequestClose={onClose}
    >
      <View
        className={`flex-1 justify-center items-center ${isLight ? "bg-white/90" : "bg-black/80"} px-6`}
      >
        <View
          className={`w-full p-6 ${bgColor} rounded-3xl border ${borderColor} shadow-2xl`}
        >
          <Text className={`${textColor} text-xl font-black mb-2 text-center`}>
            {t("accounts.settle_title")}
          </Text>
          <Text className="text-red-400 text-xs font-bold text-center">
            {t("accounts.settle_desc")}
          </Text>

          <View className="mb-8">
            <TextInput
              className={`${textColor} text-3xl font-black py-4 border-b ${isLight ? "border-black/10" : "border-white/20"} text-center`}
              placeholder="0"
              placeholderTextColor={
                isLight ? "rgba(0,0,0,0.2)" : "rgba(255,255,255,0.2)"
              }
              keyboardType="numeric"
              autoFocus={true}
              value={
                amount
                  ? amount
                      .replace(/\D/g, "")
                      .replace(/\B(?=(\d{3})+(?!\d))/g, ",")
                  : ""
              }
              onChangeText={(text) => onAmountChange(text.replace(/\D/g, ""))}
            />
            <Text className="text-blue-400 text-[10px] mt-2 text-center font-bold">
              VND
            </Text>
          </View>

          <View className="flex-row gap-4">
            <TouchableOpacity
              onPress={onClose}
              className="flex-1 py-4 items-center justify-center"
            >
              <Text className={`${subTextColor} font-bold`}>
                {t("common.cancel")}
              </Text>
            </TouchableOpacity>
            <Button
              title={t("accounts.settle_confirm_btn")}
              onPress={onConfirm}
              className="flex-[2] bg-green-500 rounded-2xl py-4"
            />
          </View>
        </View>
      </View>
    </Modal>
  );
};

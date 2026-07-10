import { Button } from "@/components/ui/Button";
import { formatCurrency } from "@/utils/format";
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
  settleInfo?: {
    principal: number;
    interest: number;
    total: number;
    isMatured: boolean;
    days: number;
  } | null;
}

export const SettlementModal: React.FC<SettlementModalProps> = ({
  visible,
  onClose,
  onConfirm,
  amount,
  onAmountChange,
  settleInfo,
}) => {
  const { t } = useTranslation();
  const { textColor, subTextColor, isLight, borderColor, background, surface } =
    useThemeColors();

  return (
    <Modal
      animationType="fade"
      transparent={true}
      visible={visible}
      onRequestClose={onClose}
    >
      <View
        style={{ backgroundColor: background }}
        className="flex-1 justify-center items-center px-6"
      >
        <View
          style={{ backgroundColor: surface }}
          className={`w-full p-6 rounded-3xl border ${borderColor} shadow-2xl`}
        >
          <Text className={`${textColor} text-xl font-black mb-2 text-center`}>
            {t("accounts.settle_title")}
          </Text>
          <Text className="text-red-400 text-xs font-bold text-center mb-4">
            {t("accounts.settle_desc")}
          </Text>

          {settleInfo && (
            <View
              className={`mb-6 p-4 rounded-2xl ${isLight ? "bg-black/5" : "bg-white/5"} border ${isLight ? "border-black/5" : "border-white/5"}`}
            >
              <View className="flex-row justify-between items-center mb-3">
                <Text
                  className={`${subTextColor} text-[10px] font-black uppercase tracking-wider`}
                >
                  {t("accounts.settle_status")}
                </Text>
                <View
                  className={`px-2 py-0.5 rounded-full ${settleInfo.isMatured ? "bg-green-500/10" : "bg-amber-500/10"}`}
                >
                  <Text
                    className={`text-[10px] font-black ${settleInfo.isMatured ? "text-green-500" : "text-amber-500"}`}
                  >
                    {settleInfo.isMatured
                      ? t("accounts.status_matured")
                      : t("accounts.status_early")}
                  </Text>
                </View>
              </View>
              <View className="flex-row justify-between items-center mb-2">
                <Text className={`${subTextColor} text-xs font-bold`}>
                  {t("accounts.principal_amount")}
                </Text>
                <Text className={`${textColor} text-xs font-black`}>
                  {formatCurrency(settleInfo.principal)}
                </Text>
              </View>
              <View className="flex-row justify-between items-center mb-2">
                <Text className={`${subTextColor} text-xs font-bold`}>
                  {t("accounts.calculated_interest")} ({settleInfo.days}{" "}
                  {t("dashboard.days_label", "ngày")})
                </Text>
                <Text className="text-green-500 text-xs font-black">
                  +{formatCurrency(settleInfo.interest)}
                </Text>
              </View>
              <View className="flex-row justify-between items-center mt-2 pt-2 border-t border-black/5 dark:border-white/5">
                <Text className={`${textColor} text-xs font-black uppercase`}>
                  {t("accounts.suggested_total")}
                </Text>
                <Text className="text-blue-500 text-sm font-black">
                  {formatCurrency(settleInfo.total)}
                </Text>
              </View>
            </View>
          )}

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

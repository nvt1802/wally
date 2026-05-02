import { BlurView } from "expo-blur";
import { CheckCircle2, LucideIcon, Trash2 } from "lucide-react-native";
import React from "react";
import { useTranslation } from "react-i18next";
import { Modal, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useThemeColors } from "../../utils/theme";

interface DialogProps {
  visible: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  description: string | React.ReactNode;
  confirmLabel?: string;
  cancelLabel?: string;
  isDanger?: boolean;
  isLoading?: boolean;
  icon?: LucideIcon;
  hideCancel?: boolean;
}

export function Dialog({
  visible,
  onClose,
  onConfirm,
  title,
  description,
  confirmLabel,
  cancelLabel,
  isDanger = true,
  isLoading = false,
  icon: Icon,
  hideCancel = false,
}: DialogProps) {
  const { textColor, subTextColor, borderColor, isLight, overlayClass } =
    useThemeColors();
  const { t } = useTranslation();
  const overlayColor = overlayClass;

  const DefaultIcon = isDanger ? Trash2 : CheckCircle2;
  const FinalIcon = Icon || DefaultIcon;

  return (
    <Modal
      animationType="fade"
      transparent={true}
      visible={visible}
      onRequestClose={onClose}
    >
      <View
        className={`flex-1 justify-center items-center ${overlayColor} px-10`}
      >
        <View
          className={`w-full p-8 rounded-[32px] border ${borderColor} items-center shadow-2xl overflow-hidden`}
          style={{
            backgroundColor: isLight
              ? "rgba(255,255,255,0.95)"
              : "rgba(26,26,26,0.95)",
          }}
        >
          {/* High intensity blur background */}
          <View style={StyleSheet.absoluteFill}>
            <BlurView
              intensity={95}
              tint={isLight ? "light" : "dark"}
              style={StyleSheet.absoluteFill}
            />
          </View>
          <View
            className={`w-16 h-16 rounded-full items-center justify-center mb-6 ${isDanger ? "bg-red-500/10" : "bg-blue-500/10"}`}
          >
            <FinalIcon size={32} color={isDanger ? "#EF4444" : "#5B7FFF"} />
          </View>

          <Text className={`${textColor} text-xl font-black mb-2 text-center`}>
            {title}
          </Text>

          <View className="mb-8 w-full">
            {typeof description === "string" ? (
              <Text className={`${subTextColor} text-sm text-center leading-5`}>
                {description}
              </Text>
            ) : (
              description
            )}
          </View>

          <View className="flex-row gap-4 w-full">
            {!hideCancel && (
              <TouchableOpacity
                onPress={onClose}
                className={`flex-1 py-4 items-center justify-center rounded-2xl ${isLight ? "bg-black/5" : "bg-white/5"}`}
              >
                <Text
                  className={`${isLight ? "text-slate-600" : "text-white/60"} font-bold`}
                >
                  {cancelLabel || t("common.cancel")}
                </Text>
              </TouchableOpacity>
            )}
            <TouchableOpacity
              onPress={onConfirm}
              disabled={isLoading}
              className={`rounded-2xl py-4 items-center justify-center ${hideCancel ? "w-full bg-blue-500" : "flex-[2] " + (isDanger ? "bg-red-500" : "bg-blue-500")}`}
            >
              <Text className="text-white font-black">
                {isLoading
                  ? t("common.loading", "Đang xử lý...")
                  : confirmLabel || t("common.confirm")}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

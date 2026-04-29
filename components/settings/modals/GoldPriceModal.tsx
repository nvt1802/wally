import React from "react";
import {
  View,
  Text,
  Modal,
  TouchableOpacity,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  Animated,
  StyleSheet,
} from "react-native";
import { BlurView } from "expo-blur";
import { X } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/Button";

interface GoldPriceModalProps {
  visible: boolean;
  onClose: () => void;
  value: string;
  onChange: (text: string) => void;
  onConfirm: () => void;
  panResponder: any;
  pan: Animated.ValueXY;
  themeProps: {
    textColor: string;
    subTextColor: string;
    iconColor: string;
    isLight: boolean;
    borderColor: string;
    overlayClass: string;
    background: string;
  };
}

export const GoldPriceModal: React.FC<GoldPriceModalProps> = ({
  visible,
  onClose,
  value,
  onChange,
  onConfirm,
  panResponder,
  pan,
  themeProps,
}) => {
  const { t } = useTranslation();
  const {
    textColor,
    subTextColor,
    iconColor,
    isLight,
    borderColor,
    overlayClass,
    background,
  } = themeProps;

  return (
    <Modal
      animationType="slide"
      transparent={true}
      visible={visible}
      onRequestClose={onClose}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={{ flex: 1 }}
      >
        <View className={`flex-1 justify-end ${overlayClass}`}>
          <Animated.View
            {...panResponder.panHandlers}
            className={`w-full p-8 pt-4 rounded-t-[40px] border-t ${borderColor} overflow-hidden`}
            style={{
              transform: [{ translateY: pan.y }],
              backgroundColor: background,
            }}
          >
            {/* Drawer Handle */}
            <View className="items-center mb-6">
              <View
                className={`w-12 h-1.5 ${isLight ? "bg-black/10" : "bg-white/20"} rounded-full`}
              />
            </View>
            {/* High intensity blur background */}
            <View style={StyleSheet.absoluteFill}>
              <BlurView
                intensity={95}
                tint={isLight ? "light" : "dark"}
                style={StyleSheet.absoluteFill}
              />
            </View>
            <View className="flex-row justify-between items-center mb-6">
              <View>
                <Text className={`${textColor} text-xl font-black`}>
                  {t("settings.gold_price_title")}
                </Text>
                <Text
                  className={`${subTextColor} text-[10px] font-bold uppercase tracking-widest mt-1`}
                >
                  {t("settings.gold_price_unit")}
                </Text>
              </View>
              <TouchableOpacity
                onPress={onClose}
                className={`p-2 ${isLight ? "bg-black/5" : "bg-white/5"} rounded-full`}
              >
                <X size={20} color={iconColor} />
              </TouchableOpacity>
            </View>

            <View className="mb-8 items-center">
              <TextInput
                className={`${textColor} text-4xl font-black py-4 border-b ${isLight ? "border-black/10" : "border-white/20"} text-center w-full`}
                value={
                  value
                    ? value
                        .toString()
                        .replace(/\D/g, "")
                        .replace(/\B(?=(\d{3})+(?!\d))/g, ",")
                    : ""
                }
                onChangeText={onChange}
                placeholder="0"
                placeholderTextColor={
                  isLight ? "rgba(0,0,0,0.1)" : "rgba(255,255,255,0.1)"
                }
                keyboardType="numeric"
                autoFocus={true}
              />
            </View>

            <Button
              title={t("settings.gold_price_confirm")}
              onPress={onConfirm}
              className="bg-yellow-500 rounded-2xl py-4"
            />
          </Animated.View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
};

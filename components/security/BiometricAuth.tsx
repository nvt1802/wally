import { useSecurityStore } from "@/store/useSecurityStore";
import { useThemeColors } from "@/utils/theme";
import { BlurView } from "expo-blur";
import * as Haptics from "expo-haptics";
import { Fingerprint, Lock } from "lucide-react-native";
import React from "react";
import { useTranslation } from "react-i18next";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";

interface BiometricAuthProps {
  onSuccess: () => void;
  onUsePin: () => void;
}

export const BiometricAuth: React.FC<BiometricAuthProps> = ({
  onSuccess,
  onUsePin,
}) => {
  const { authenticateBiometric } = useSecurityStore();
  const { textColor, subTextColor, background, isLight } = useThemeColors();
  const { t } = useTranslation();

  const handleAuthenticate = async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    const success = await authenticateBiometric();
    if (success) {
      onSuccess();
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: background }]}>
      <BlurView
        intensity={isLight ? 40 : 20}
        style={StyleSheet.absoluteFill}
        tint={isLight ? "light" : "dark"}
      />

      <View className="items-center justify-center px-8">
        <Text className={`${textColor} text-2xl font-black text-center mb-2`}>
          {t("security.biometric_unlock_title", "Mở khóa bằng vân tay")}
        </Text>
        <Text className={`${subTextColor} text-sm text-center mb-16 px-4`}>
          {t(
            "security.biometric_unlock_desc",
            "Sử dụng cảm biến sinh trắc học để truy cập nhanh vào Wally",
          )}
        </Text>

        <TouchableOpacity
          onPress={handleAuthenticate}
          className="w-24 h-24 bg-indigo-500 rounded-full items-center justify-center mb-10 shadow-xl shadow-indigo-500/40"
          activeOpacity={0.8}
        >
          <Fingerprint size={40} color="white" strokeWidth={2} />
        </TouchableOpacity>

        <TouchableOpacity
          onPress={onUsePin}
          className="flex-row items-center gap-2 py-4"
          activeOpacity={0.7}
        >
          <Lock size={16} color={isLight ? "#6366F1" : "#818CF8"} />
          <Text className="text-indigo-500 font-bold">
            {t("security.use_pin_instead", "Sử dụng mã PIN thay thế")}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: "center",
    alignItems: "center",
    zIndex: 10000,
  },
});

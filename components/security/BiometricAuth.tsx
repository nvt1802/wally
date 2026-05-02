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

      <View className="flex-1 justify-between py-20 px-8 items-center">
        {/* Top Section: Information */}
        <View className="items-center mt-12">
          <Text className={`${textColor} text-3xl font-black text-center mb-3`}>
            {t("security.biometric_unlock_title", "Xác thực sinh trắc học")}
          </Text>
          <Text
            className={`${subTextColor} text-base text-center px-6 leading-6`}
          >
            {t(
              "security.biometric_unlock_desc",
              "Sử dụng vân tay hoặc khuôn mặt để truy cập nhanh vào tài khoản của bạn",
            )}
          </Text>
        </View>

        {/* Bottom Section: Fingerprint Sensor Area */}
        <View className="items-center mb-10">
          <TouchableOpacity
            onPress={handleAuthenticate}
            className="w-24 h-24 bg-indigo-500 rounded-full items-center justify-center mb-8 shadow-2xl shadow-indigo-500/50"
            style={{ elevation: 12 }}
            activeOpacity={0.8}
          >
            <Fingerprint size={48} color="white" strokeWidth={1.5} />
          </TouchableOpacity>

          <TouchableOpacity
            onPress={onUsePin}
            className="flex-row items-center gap-2 py-4 px-6 bg-indigo-500/10 rounded-full"
            activeOpacity={0.7}
          >
            <Lock size={14} color={isLight ? "#6366F1" : "#818CF8"} />
            <Text className="text-indigo-500 font-bold text-sm uppercase tracking-wider">
              {t("security.use_pin_instead", "Sử dụng mã PIN")}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 10000,
  },
});

import { APP_THEMES, getAppBackground } from "@/utils/theme";
import { BlurView } from "expo-blur";
import * as Haptics from "expo-haptics";
import { CheckCircle2, X } from "lucide-react-native";
import React from "react";
import { useTranslation } from "react-i18next";
import {
  Animated,
  ImageBackground,
  Modal,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

interface ThemeModalProps {
  visible: boolean;
  onClose: () => void;
  appTheme: string;
  updateTheme: (theme: string) => void;
  panResponder: any;
  pan: Animated.ValueXY;
  themeProps: {
    textColor: string;
    iconColor: string;
    isLight: boolean;
    borderColor: string;
    overlayClass: string;
    background: string;
  };
}

export const ThemeModal: React.FC<ThemeModalProps> = ({
  visible,
  onClose,
  appTheme,
  updateTheme,
  panResponder,
  pan,
  themeProps,
}) => {
  const { t } = useTranslation();
  const {
    textColor,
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
      <View className={`flex-1 justify-end ${overlayClass}`}>
        <Animated.View
          {...panResponder.panHandlers}
          className={`rounded-t-[40px] p-8 pt-4 border-t ${borderColor} overflow-hidden`}
          style={{
            transform: [{ translateY: pan.y }],
            backgroundColor: isLight ? "rgba(255,255,255,0.95)" : background,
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
          <View className="flex-row justify-between items-center mb-8">
            <Text className={`${textColor} text-2xl font-black`}>
              {t("settings.choose_theme")}
            </Text>
            <TouchableOpacity
              onPress={onClose}
              className={`p-2 ${isLight ? "bg-black/5" : "bg-white/5"} rounded-full`}
            >
              <X size={20} color={iconColor} />
            </TouchableOpacity>
          </View>

          <View className="flex-row flex-wrap justify-between gap-4">
            {Object.keys(APP_THEMES).map((themeKey) => (
              <TouchableOpacity
                key={themeKey}
                onPress={() => {
                  updateTheme(themeKey);
                  Haptics.selectionAsync();
                }}
                className={`w-[47%] aspect-[4/3] rounded-3xl overflow-hidden border-2 ${appTheme === themeKey ? "border-blue-500" : "border-transparent"}`}
              >
                <ImageBackground
                  source={getAppBackground(themeKey)}
                  className="flex-1 justify-end p-3"
                >
                  <View className="bg-black/40 px-2 py-1 rounded-lg self-start">
                    <Text className="text-white text-[10px] font-black uppercase tracking-widest">
                      {t(`settings.theme_${themeKey}`)}
                    </Text>
                  </View>
                  {appTheme === themeKey && (
                    <View className="absolute top-2 right-2 w-6 h-6 bg-blue-500 rounded-full items-center justify-center">
                      <CheckCircle2 size={14} color="white" />
                    </View>
                  )}
                </ImageBackground>
              </TouchableOpacity>
            ))}
          </View>

          <View className="h-10" />
        </Animated.View>
      </View>
    </Modal>
  );
};

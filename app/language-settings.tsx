import { GlassCard } from "@/components/ui/GlassCard";
import { useSettingsStore } from "@/store/useSettingsStore";
import { getAppBackground, useThemeColors } from "@/utils/theme";
import * as Haptics from "expo-haptics";
import { Stack, useRouter } from "expo-router";
import { Check, ChevronLeft } from "lucide-react-native";
import React from "react";
import { useTranslation } from "react-i18next";
import {
  ImageBackground,
  ScrollView,
  StatusBar,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

export default function LanguageSettingsScreen() {
  const { t, i18n } = useTranslation();
  const router = useRouter();
  const { appTheme, updateLanguage } = useSettingsStore();
  const { textColor, subTextColor, isLight } = useThemeColors();

  const languages = [
    { code: "vi", name: "Tiếng Việt", flag: "🇻🇳", label: "Vietnamese" },
    { code: "en", name: "English", flag: "🇺🇸", label: "English" },
  ];

  const handleSelect = (code: string) => {
    Haptics.selectionAsync();
    updateLanguage(code);
  };

  return (
    <ImageBackground
      source={getAppBackground(appTheme)}
      className="flex-1"
      resizeMode="cover"
    >
      <Stack.Screen options={{ headerShown: false }} />
      <StatusBar barStyle={isLight ? "dark-content" : "light-content"} />

      <View style={{ flex: 1 }}>
        {/* Header Section */}
        <View className="px-6 pt-[60px] mb-8">
          <View className="flex-row items-center">
            <TouchableOpacity
              onPress={() => router.back()}
              className={`w-10 h-10 rounded-full ${
                isLight ? "bg-black/5" : "bg-white/10"
              } items-center justify-center mr-4`}
            >
              <ChevronLeft size={20} color={isLight ? "#0F172A" : "#FFFFFF"} />
            </TouchableOpacity>
            <View className="flex-1">
              <Text
                className={`${textColor} text-3xl font-black`}
                numberOfLines={1}
              >
                {t("settings.language")}
              </Text>
              <Text
                className={`${subTextColor} text-[9px] font-black uppercase tracking-[2px]`}
              >
                {t("settings.system_section")}
              </Text>
            </View>
          </View>
        </View>

        <ScrollView
          className="flex-1 px-6"
          showsVerticalScrollIndicator={false}
        >
          <View className="mb-8">
            <View className="flex-row items-center gap-2 mb-4 ml-1">
              <View className="w-1.5 h-1.5 rounded-full bg-indigo-500" />
              <Text
                className={`${subTextColor} text-[10px] font-black uppercase tracking-widest`}
              >
                {t("settings.language_options")}
              </Text>
            </View>

            <GlassCard
              intensity={isLight ? 80 : 30}
              borderRadius={32}
              className="p-2"
            >
              {languages.map((lang, index) => (
                <React.Fragment key={lang.code}>
                  <TouchableOpacity
                    onPress={() => handleSelect(lang.code)}
                    className="flex-row items-center justify-between p-4"
                    activeOpacity={0.7}
                  >
                    <View className="flex-row items-center gap-4">
                      <View
                        className={`w-12 h-12 rounded-2xl items-center justify-center ${
                          i18n.language === lang.code
                            ? isLight
                              ? "bg-indigo-500/10"
                              : "bg-indigo-400/20"
                            : isLight
                              ? "bg-black/5"
                              : "bg-white/5"
                        }`}
                      >
                        <Text className="text-2xl">{lang.flag}</Text>
                      </View>
                      <View>
                        <Text className={`${textColor} text-base font-bold`}>
                          {lang.name}
                        </Text>
                        <Text className={`${subTextColor} text-xs`}>
                          {lang.label}
                        </Text>
                      </View>
                    </View>
                    {i18n.language === lang.code && (
                      <View className="w-6 h-6 rounded-full bg-emerald-500 items-center justify-center">
                        <Check size={14} color="white" strokeWidth={3} />
                      </View>
                    )}
                  </TouchableOpacity>
                  {index < languages.length - 1 && (
                    <View
                      className={`h-[1px] mx-4 ${
                        isLight ? "bg-black/5" : "bg-white/5"
                      }`}
                    />
                  )}
                </React.Fragment>
              ))}
            </GlassCard>
          </View>

          <View className="mt-8 px-4">
            <Text className={`${subTextColor} text-center text-xs leading-5`}>
              {t("settings.language_desc")}
            </Text>
          </View>

          <View className="h-20" />
        </ScrollView>
      </View>
    </ImageBackground>
  );
}

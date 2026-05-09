import { useAchievementStore } from "@/store/useAchievementStore";
import { useSettingsStore } from "@/store/useSettingsStore";
import { APP_THEMES, getAppBackground, useThemeColors } from "@/utils/theme";
import * as Haptics from "expo-haptics";
import { Stack, useRouter } from "expo-router";
import { CheckCircle2, ChevronLeft } from "lucide-react-native";
import * as React from "react";
import { useTranslation } from "react-i18next";
import {
  ImageBackground,
  ScrollView,
  StatusBar,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

export default function AppearanceScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const {
    appTheme,
    updateTheme,
    tabBarColor,
    updateTabBarColor,
    tabBarBgColor,
    updateTabBarBgColor,
  } = useSettingsStore();
  const { textColor, subTextColor, isLight } = useThemeColors();
  const { progress, fetchData } = useAchievementStore();

  React.useEffect(() => {
    fetchData();
  }, [fetchData]);

  const THEME_REQUIREMENTS: Record<string, number> = {
    gold: 10,
    midnight: 30,
  };

  const PRESET_COLORS = [
    "#5B7FFF", // Original Blue
    "#6366F1", // Indigo
    "#A855F7", // Purple
    "#EC4899", // Pink
    "#EF4444", // Red
    "#F59E0B", // Amber
    "#10B981", // Emerald
    "#06B6D4", // Cyan
    "#64748B", // Slate
  ];

  const BG_PRESET_COLORS = [
    "", // Default
    "#000000", // Pitch Black
    "#0F172A", // Navy
    "#1E293B", // Slate Dark
    "#111827", // Gray 900
    "#FFFFFF", // White
    "#F8FAFC", // Slate Light
    "#F1F5F9", // Slate 100
  ];

  return (
    <ImageBackground
      source={getAppBackground(appTheme)}
      className="flex-1"
      resizeMode="cover"
    >
      <Stack.Screen options={{ headerShown: false }} />
      <StatusBar barStyle={isLight ? "dark-content" : "light-content"} />

      <View className="px-6 pt-[60px] mb-8">
        <View className="flex-row items-center">
          <TouchableOpacity
            onPress={() => router.back()}
            className={`w-10 h-10 rounded-full ${isLight ? "bg-black/5" : "bg-white/10"} items-center justify-center mr-4`}
          >
            <ChevronLeft size={20} color={isLight ? "#0F172A" : "white"} />
          </TouchableOpacity>
          <View>
            <Text className={`${textColor} text-3xl font-black tracking-tight`}>
              {t("settings.appearance")}
            </Text>
            <Text
              className={`${subTextColor} text-[9px] font-black uppercase tracking-[2px]`}
            >
              {t("settings.choose_theme")}
            </Text>
          </View>
        </View>
      </View>

      <ScrollView
        className="flex-1 px-6"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 40 }}
      >
        <View className="flex-row flex-wrap justify-between gap-4">
          {Object.keys(APP_THEMES).map((themeKey) => {
            const levelRequired = THEME_REQUIREMENTS[themeKey] || 0;
            const isLocked = (progress?.level || 1) < levelRequired;

            return (
              <TouchableOpacity
                key={themeKey}
                disabled={isLocked}
                onPress={() => {
                  updateTheme(themeKey);
                  Haptics.selectionAsync();
                }}
                className={`w-[47%] aspect-[4/3] rounded-3xl overflow-hidden border-2 ${
                  appTheme === themeKey ? "border-blue-500" : "border-transparent"
                } ${isLocked ? "opacity-50" : "opacity-100"}`}
              >
                <ImageBackground
                  source={getAppBackground(themeKey)}
                  className="flex-1 justify-end p-3"
                >
                  <View className="bg-black/40 px-2 py-1 rounded-lg self-start flex-row items-center">
                    <Text className="text-white text-[10px] font-black uppercase tracking-widest">
                      {t(`settings.theme_${themeKey}`)}
                    </Text>
                    {isLocked && (
                      <View className="ml-2 bg-yellow-500/80 rounded-full px-1.5 py-0.5">
                        <Text className="text-[8px] text-black font-black">
                          LVL {levelRequired}
                        </Text>
                      </View>
                    )}
                  </View>
                  {appTheme === themeKey && (
                    <View className="absolute top-2 right-2 w-6 h-6 bg-blue-500 rounded-full items-center justify-center">
                      <CheckCircle2 size={14} color="white" />
                    </View>
                  )}
                </ImageBackground>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Tab Bar Accent Color Selection */}
        <View className="mt-10">
          <Text
            className={`${subTextColor} text-[9px] font-black uppercase tracking-[2px] mb-4`}
          >
            {t("settings.tab_bar_color")}
          </Text>
          <View className="flex-row flex-wrap gap-4">
            {PRESET_COLORS.map((color) => (
              <TouchableOpacity
                key={color}
                onPress={() => {
                  updateTabBarColor(color);
                  Haptics.selectionAsync();
                }}
                style={{ backgroundColor: color }}
                className={`w-12 h-12 rounded-full border-2 ${
                  tabBarColor === color
                    ? isLight
                      ? "border-black"
                      : "border-white"
                    : "border-transparent"
                } items-center justify-center shadow-sm`}
              >
                {tabBarColor === color && (
                  <CheckCircle2 size={16} color="white" />
                )}
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Menu Background Color Selection */}
        <View className="mt-10">
          <Text
            className={`${subTextColor} text-[9px] font-black uppercase tracking-[2px] mb-4`}
          >
            {t("settings.tab_bar_bg_color")}
          </Text>
          <View className="flex-row flex-wrap gap-4">
            {BG_PRESET_COLORS.map((color) => {
              const isDefault = color === "";
              const isActive = tabBarBgColor === color;
              const displayColor = isDefault
                ? isLight
                  ? "#F8FAFC"
                  : "#0F172A"
                : color;

              return (
                <TouchableOpacity
                  key={color || "default"}
                  onPress={() => {
                    updateTabBarBgColor(color);
                    Haptics.selectionAsync();
                  }}
                  style={{ backgroundColor: displayColor }}
                  className={`w-12 h-12 rounded-full border-2 ${
                    isActive
                      ? isLight
                        ? "border-black"
                        : "border-white"
                      : "border-transparent"
                  } items-center justify-center shadow-sm`}
                >
                  {isDefault && !isActive && (
                    <Text className="text-[8px] font-bold opacity-40">DEF</Text>
                  )}
                  {isActive && (
                    <CheckCircle2
                      size={16}
                      color={
                        displayColor === "#FFFFFF" ||
                        displayColor === "#F8FAFC" ||
                        displayColor === "#F1F5F9"
                          ? "black"
                          : "white"
                      }
                    />
                  )}
                </TouchableOpacity>
              );
            })}
          </View>
        </View>
      </ScrollView>
    </ImageBackground>
  );
}

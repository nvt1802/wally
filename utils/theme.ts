import { useSettingsStore } from "@/store/useSettingsStore";

export const APP_THEMES: Record<string, any> = {
  ocean: require("@/assets/images/wally_bg.jpg"),
  midnight: require("@/assets/images/bg_midnight_new.jpg"),
  forest: require("@/assets/images/bg_forest.jpg"),
  sunset: require("@/assets/images/bg_sunset.jpg"),
  light: require("@/assets/images/bg_light.jpg"),
  light_premium: require("@/assets/images/bg_light_premium.jpg"),
  gold: require("@/assets/images/bg_gold.jpg"),

  // Generated Premium Wallpapers for 4 Display Modes
  light_luxury: require("@/assets/images/bg_light_luxury.jpg"),
  dark_neon: require("@/assets/images/bg_dark_neon.jpg"),
  gold_obsidian: require("@/assets/images/bg_gold_obsidian.jpg"),
  midnight_nebula: require("@/assets/images/bg_midnight_nebula.jpg"),
};

export type ThemeType = keyof typeof APP_THEMES;

export const getAppBackground = (theme: string, bgSetting?: string) => {
  const currentBg =
    bgSetting || useSettingsStore.getState().backgroundImageSetting;

  if (currentBg) {
    if (APP_THEMES[currentBg]) {
      return APP_THEMES[currentBg];
    }
    if (
      currentBg.startsWith("file://") ||
      currentBg.startsWith("content://") ||
      currentBg.startsWith("data:") ||
      currentBg.startsWith("ph://")
    ) {
      return { uri: currentBg };
    }
  }

  return APP_THEMES[theme] || APP_THEMES.ocean;
};

export const isLightTheme = (theme: string) => {
  return theme === "light";
};

export function getThemeColors(theme: string) {
  const isLight = isLightTheme(theme);

  // Default values (Ocean / General)
  let colors = {
    background: isLight ? "#F8FAFC" : "#0F172A",
    surface: isLight ? "#FFFFFF" : "#1A1A1A",
    text: isLight ? "#0F172A" : "#FFFFFF",
    subText: isLight ? "#64748B" : "rgba(255, 255, 255, 0.65)",
    icon: isLight ? "#0F172A" : "#FFFFFF",
    border: isLight ? "rgba(0, 0, 0, 0.05)" : "rgba(255, 255, 255, 0.1)",
    tint: isLight ? "light" : ("dark" as "light" | "dark"),
    overlay: isLight ? "rgba(0, 0, 0, 0.6)" : "rgba(0, 0, 0, 0.9)",
    primary: "#6366F1", // Indigo
    secondary: "#A855F7", // Violet
  };

  if (theme === "midnight") {
    colors.surface = "#0D1117";
    colors.background = "#010409";
    colors.primary = "#38BDF8"; // Sky Blue
    colors.secondary = "#818CF8"; // Indigo
  } else if (theme === "gold") {
    colors.surface = "#1A1605";
    colors.background = "#0D0B01";
    colors.primary = "#F59E0B"; // Gold/Amber
    colors.secondary = "#B45309"; // Dark Amber
    colors.text = "#FEF3C7"; // Light Gold
    colors.subText = "rgba(254, 243, 199, 0.6)";
  } else if (theme === "forest") {
    colors.surface = "#0B1A12";
    colors.background = "#05100B";
    colors.primary = "#10B981"; // Emerald
    colors.secondary = "#34D399"; // Green
  } else if (theme === "sunset") {
    colors.surface = "#1A0B1A";
    colors.background = "#100510";
    colors.primary = "#F43F5E"; // Rose
    colors.secondary = "#FB923C"; // Orange
  } else if (theme === "light") {
    colors.primary = "#4F46E5"; // Deeper Indigo
    colors.secondary = "#7C3AED"; // Deeper Violet
  }

  return colors;
}

export function useThemeColors() {
  const { appTheme, backgroundImageSetting } = useSettingsStore();
  const isLight = isLightTheme(appTheme);
  const colors = getThemeColors(appTheme);

  return {
    ...colors,
    isLight,
    backgroundImageSetting,
    textColor: isLight ? "text-slate-900" : "text-white",
    subTextColor: isLight ? "text-slate-500" : "text-white/60",
    iconColor: isLight ? "#0F172A" : "#FFFFFF",
    borderColor: isLight ? "border-black/5" : "border-white/10",
    bgColor: isLight
      ? "bg-white"
      : appTheme === "midnight"
        ? "bg-[#0D1117]"
        : appTheme === "forest"
          ? "bg-[#0B1A12]"
          : appTheme === "sunset"
            ? "bg-[#1A0B1A]"
            : appTheme === "gold"
              ? "bg-[#0D0B01]"
              : "bg-[#1A1A1A]",
    surfaceOpacity: isLight ? 1 : 0.95,
    overlayClass: isLight ? "bg-black/60" : "bg-black/95",
  };
}

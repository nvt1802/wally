import { useSettingsStore } from "@/store/useSettingsStore";
import { isLightTheme } from "@/utils/theme";
import { BlurView } from "expo-blur";
import React from "react";
import { StyleSheet, View, ViewStyle, StyleProp } from "react-native";

interface GlassCardProps {
  children: React.ReactNode;
  className?: string;
  intensity?: number;
  borderRadius?: number;
  style?: StyleProp<ViewStyle>;
}

export const GlassCard = ({
  children,
  className = "",
  intensity,
  borderRadius = 32,
  style,
}: GlassCardProps) => {
  const { appTheme } = useSettingsStore();
  const isLight = isLightTheme(appTheme);

  // Auto-set intensity based on theme if not provided
  const finalIntensity =
    intensity !== undefined ? intensity : isLight ? 80 : 20;

  // Extract padding classes if present to apply to the inner view
  const match = className.match(/p[xytrbl]?-\d+/);
  const paddingClass = match ? match[0] : "p-5";
  const containerClass = className.replace(/p[xytrbl]?-\d+/, "");

  return (
    <View
      className={`overflow-hidden border ${isLight ? "border-black/5" : "border-white/10"} ${containerClass}`}
      style={[{ borderRadius }, style]}
    >
      <BlurView
        intensity={finalIntensity}
        tint={isLight ? "light" : "dark"}
        style={StyleSheet.absoluteFill}
      />
      <View
        className={`${isLight ? "bg-white/40" : "bg-black/20"} absolute inset-0`}
      />
      <View className={paddingClass} style={{ flexGrow: 1 }}>
        {children}
      </View>
    </View>
  );
};

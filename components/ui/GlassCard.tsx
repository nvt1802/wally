import { BlurView } from "expo-blur";
import React from "react";
import { StyleSheet, View } from "react-native";

interface GlassCardProps {
  children: React.ReactNode;
  className?: string;
  intensity?: number;
  borderRadius?: number;
}

export const GlassCard = ({
  children,
  className = "",
  intensity = 20,
  borderRadius = 32,
}: GlassCardProps) => {
  // Extract padding classes if present to apply to the inner view
  const match = className.match(/p[xytrbl]?-\d+/);
  const paddingClass = match ? match[0] : "p-5";
  const containerClass = className.replace(/p[xytrbl]?-\d+/, "");

  return (
    <View
      className={`overflow-hidden border border-white/10 ${containerClass}`}
      style={{ borderRadius }}
    >
      <BlurView
        intensity={intensity}
        tint="dark"
        style={StyleSheet.absoluteFill}
      />
      <View className="bg-black/20 absolute inset-0" />
      <View className={paddingClass} style={{ flexGrow: 1 }}>{children}</View>
    </View>
  );
};

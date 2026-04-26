import { BlurView } from "expo-blur";
import React from "react";
import { StyleSheet, View } from "react-native";

interface GlassCardProps {
  children: React.ReactNode;
  className?: string;
  intensity?: number;
}

export const GlassCard = ({
  children,
  className = "",
  intensity = 20,
}: GlassCardProps) => {
  return (
    <View
      className={`overflow-hidden rounded-[32px] border border-white/10 ${className}`}
    >
      <BlurView
        intensity={intensity}
        tint="dark"
        style={StyleSheet.absoluteFill}
      />
      <View className="bg-black/20 absolute inset-0" />
      <View className="p-5">{children}</View>
    </View>
  );
};

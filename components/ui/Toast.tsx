import { useToastStore } from "@/store/useToastStore";
import { BlurView } from "expo-blur";
import { AlertCircle, CheckCircle2, Info } from "lucide-react-native";
import React from "react";
import { StyleSheet, Text, View } from "react-native";
import Animated, { FadeInDown, FadeOutDown } from "react-native-reanimated";

export const Toast = () => {
  const { message, type, isVisible } = useToastStore();

  if (!isVisible) return null;

  const getIcon = () => {
    switch (type) {
      case "success":
        return <CheckCircle2 size={20} color="#10B981" />;
      case "error":
        return <AlertCircle size={20} color="#EF4444" />;
      case "info":
        return <Info size={20} color="#3498DB" />;
    }
  };

  const getBorderColor = () => {
    switch (type) {
      case "success":
        return "rgba(16, 185, 129, 0.2)";
      case "error":
        return "rgba(239, 68, 68, 0.2)";
      case "info":
        return "rgba(52, 152, 219, 0.2)";
    }
  };

  return (
    <Animated.View
      entering={FadeInDown.springify()}
      exiting={FadeOutDown}
      style={[styles.container, { borderColor: getBorderColor() }]}
    >
      <BlurView intensity={80} tint="dark" style={StyleSheet.absoluteFill} />
      <View className="flex-row items-center px-4 py-3 gap-3">
        {getIcon()}
        <Text className="text-white text-sm font-bold flex-1">{message}</Text>
      </View>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: "absolute",
    bottom: 100,
    left: 20,
    right: 20,
    borderRadius: 20,
    overflow: "hidden",
    borderWidth: 1,
    zIndex: 9999,
  },
});

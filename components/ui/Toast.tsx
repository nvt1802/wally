import { useToastStore } from "@/store/useToastStore";
import { BlurView } from "expo-blur";
import { AlertCircle, CheckCircle2, Info } from "lucide-react-native";
import React from "react";
import { StyleSheet, Text, View } from "react-native";
import Animated, { FadeInUp, FadeOutUp } from "react-native-reanimated";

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
        return "rgba(16, 185, 129, 0.4)";
      case "error":
        return "rgba(239, 68, 68, 0.4)";
      case "info":
        return "rgba(52, 152, 219, 0.4)";
    }
  };

  return (
    <Animated.View
      entering={FadeInUp.springify()}
      exiting={FadeOutUp}
      style={[styles.container, { borderColor: getBorderColor() }]}
    >
      <BlurView intensity={100} tint="dark" style={StyleSheet.absoluteFill} />
      <View className="flex-row items-center px-6 py-4 gap-4 bg-black/80">
        {getIcon()}
        <Text className="text-white text-sm font-bold flex-1">{message}</Text>
      </View>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: "absolute",
    top: 60,
    left: 20,
    right: 20,
    borderRadius: 24,
    overflow: "hidden",
    borderWidth: 1.5,
    zIndex: 10000,
    elevation: 10,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
});

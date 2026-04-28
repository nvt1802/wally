import { useToastStore } from "@/store/useToastStore";
import { BlurView } from "expo-blur";
import { AlertCircle, CheckCircle2, Info } from "lucide-react-native";
import React, { useEffect, useRef, useState } from "react";
import { Animated, StyleSheet, Text, View } from "react-native";

export const Toast = () => {
  const { message, type, isVisible } = useToastStore();
  const opacity = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(-20)).current;
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    if (isVisible) {
      setIsMounted(true);
      Animated.parallel([
        Animated.timing(opacity, {
          toValue: 1,
          duration: 250,
          useNativeDriver: true,
        }),
        Animated.timing(translateY, {
          toValue: 0,
          duration: 250,
          useNativeDriver: true,
        }),
      ]).start();
    } else {
      Animated.parallel([
        Animated.timing(opacity, {
          toValue: 0,
          duration: 200,
          useNativeDriver: true,
        }),
        Animated.timing(translateY, {
          toValue: -20,
          duration: 200,
          useNativeDriver: true,
        }),
      ]).start(({ finished }) => {
        if (finished) setIsMounted(false);
      });
    }
  }, [isVisible, opacity, translateY]);

  if (!isMounted) return null;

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
      style={[
        styles.container,
        { borderColor: getBorderColor(), opacity, transform: [{ translateY }] },
      ]}
    >
      <BlurView intensity={100} tint="dark" style={StyleSheet.absoluteFill} />
      <View style={styles.content}>
        {getIcon()}
        <Text style={styles.text}>{message}</Text>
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
  content: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 24,
    paddingVertical: 16,
    gap: 16,
    backgroundColor: "rgba(0,0,0,0.8)",
  },
  text: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "600",
    flex: 1,
  },
});

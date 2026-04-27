import { Colors } from "@/constants/theme";
import { useColorScheme } from "@/hooks/use-color-scheme";
import * as Haptics from "expo-haptics";
import React from "react";
import {
  StyleSheet,
  Text,
  TextStyle,
  TouchableOpacity,
  ViewStyle,
} from "react-native";

interface ButtonProps {
  title: string;
  onPress: () => void;
  variant?: "primary" | "secondary" | "outline" | "ghost";
  style?: ViewStyle;
  textStyle?: TextStyle;
  disabled?: boolean;
  className?: string;
}

export const Button = ({
  title,
  onPress,
  variant = "primary",
  style,
  textStyle,
  disabled,
  className,
}: ButtonProps) => {
  const colorScheme = useColorScheme() ?? "light";
  const theme = Colors[colorScheme];

  const handlePress = () => {
    Haptics.selectionAsync();
    onPress();
  };

  const getStyles = () => {
    switch (variant) {
      case "primary":
        return {
          button: { backgroundColor: theme.tint },
          text: { color: "#fff" },
        };
      case "secondary":
        return {
          button: { backgroundColor: theme.card },
          text: { color: theme.text },
        };
      case "outline":
        return {
          button: {
            backgroundColor: "transparent",
            borderWidth: 1,
            borderColor: theme.tint,
          },
          text: { color: theme.tint },
        };
      case "ghost":
        return {
          button: { backgroundColor: "transparent" },
          text: { color: theme.tint },
        };
      default:
        return {
          button: { backgroundColor: theme.tint },
          text: { color: "#fff" },
        };
    }
  };

  const variantStyles = getStyles();

  return (
    <TouchableOpacity
      onPress={handlePress}
      disabled={disabled}
      className={className}
      style={[
        styles.button,
        variantStyles.button,
        disabled && { opacity: 0.5 },
        style,
      ]}
    >
      <Text style={[styles.text, variantStyles.text, textStyle]}>{title}</Text>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  button: {
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  text: {
    fontSize: 16,
    fontWeight: "600",
  },
});

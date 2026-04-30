import { useThemeColors } from "@/utils/theme";
import * as Haptics from "expo-haptics";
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
  const { primary, text: textColor, surface, isLight } = useThemeColors();

  const handlePress = () => {
    Haptics.selectionAsync();
    onPress();
  };

  const getStyles = () => {
    switch (variant) {
      case "primary":
        return {
          button: { backgroundColor: primary },
          text: { color: "#fff" },
        };
      case "secondary":
        return {
          button: {
            backgroundColor: isLight
              ? "rgba(0,0,0,0.05)"
              : "rgba(255,255,255,0.1)",
          },
          text: { color: textColor },
        };
      case "outline":
        return {
          button: {
            backgroundColor: "transparent",
            borderWidth: 1,
            borderColor: primary,
          },
          text: { color: primary },
        };
      case "ghost":
        return {
          button: { backgroundColor: "transparent" },
          text: { color: primary },
        };
      default:
        return {
          button: { backgroundColor: primary },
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

import { useSecurityStore } from "@/store/useSecurityStore";
import { useThemeColors } from "@/utils/theme";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import * as React from "react";
import {
  Dimensions,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

const { useEffect, useState } = React;

const { width } = Dimensions.get("window");

interface PinScreenProps {
  mode?: "verify" | "set" | "confirm";
  onSuccess?: (pin?: string) => void;
  onCancel?: () => void;
  title?: string;
  disableAutoBiometric?: boolean;
}

export const PinScreen = ({
  mode = "verify",
  onSuccess,
  onCancel,
  title: customTitle,
  disableAutoBiometric = false,
}: PinScreenProps) => {
  const [pin, setPin] = useState("");
  const [confirmPin, setConfirmPin] = useState("");
  const [step, setStep] = useState<"enter" | "confirm">("enter");
  const [error, setError] = useState(false);
  const {
    verifyPin,
    setUnlocked,
    isBiometricEnabled,
    isBiometricSupported,
    authenticateBiometric,
  } = useSecurityStore();

  const handleBiometric = React.useCallback(async () => {
    const success = await authenticateBiometric();
    if (success) {
      onSuccess?.();
    }
  }, [authenticateBiometric, onSuccess]);

  useEffect(() => {
    if (mode === "set") setStep("enter");

    // Tự động gọi sinh trắc học nếu đang ở chế độ verify và đã bật, và không bị disable
    if (
      mode === "verify" &&
      isBiometricEnabled &&
      isBiometricSupported &&
      !disableAutoBiometric
    ) {
      handleBiometric();
    }
  }, [
    mode,
    isBiometricEnabled,
    isBiometricSupported,
    disableAutoBiometric,
    handleBiometric,
  ]);

  const handlePress = async (num: string) => {
    if (pin.length >= 4) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    const newPin = pin + num;
    setPin(newPin);
    setError(false);

    if (newPin.length === 4) {
      if (mode === "verify") {
        const isValid = await verifyPin(newPin);
        if (isValid) {
          setUnlocked(true);
          onSuccess?.();
        } else {
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
          setError(true);
          setTimeout(() => setPin(""), 500);
        }
      } else if (mode === "set") {
        if (step === "enter") {
          setConfirmPin(newPin);
          setPin("");
          setStep("confirm");
        } else {
          if (newPin === confirmPin) {
            onSuccess?.(newPin);
          } else {
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
            setError(true);
            setTimeout(() => {
              setPin("");
              setStep("enter");
            }, 500);
          }
        }
      }
    }
  };

  const handleDelete = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setPin(pin.slice(0, -1));
  };

  const { textColor, subTextColor, background, isLight } = useThemeColors();

  const getTitle = () => {
    if (customTitle) return customTitle;
    if (mode === "verify") return "Nhập mã PIN";
    if (step === "enter") return "Thiết lập mã PIN";
    return "Xác nhận mã PIN";
  };

  return (
    <View style={[styles.container, { backgroundColor: background }]}>
      <View style={styles.header}>
        <Ionicons name="lock-closed" size={48} color="#10B981" />
        <Text
          style={[styles.title, { color: isLight ? textColor : "#FFFFFF" }]}
        >
          {getTitle()}
        </Text>
        <Text
          style={[
            styles.subtitle,
            { color: isLight ? subTextColor : "rgba(255,255,255,0.6)" },
          ]}
        >
          {error
            ? "Mã PIN không đúng, vui lòng thử lại"
            : "Bảo mật dữ liệu của bạn"}
        </Text>
      </View>

      <View style={styles.dotsContainer}>
        {[1, 2, 3, 4].map((i) => (
          <View
            key={i}
            style={[
              styles.dot,
              {
                backgroundColor:
                  pin.length >= i
                    ? "#10B981"
                    : isLight
                      ? "rgba(0,0,0,0.1)"
                      : "rgba(255,255,255,0.2)",
              },
              error && { backgroundColor: "#EF4444" },
            ]}
          />
        ))}
      </View>

      <View style={styles.keypad}>
        {[1, 2, 3, 4, 5, 6, 7, 8, 9, "biometric", 0, "delete"].map(
          (item, index) => {
            if (item === "biometric") {
              if (
                mode === "verify" &&
                isBiometricSupported &&
                isBiometricEnabled
              ) {
                return (
                  <TouchableOpacity
                    key={index}
                    style={styles.key}
                    onPress={handleBiometric}
                  >
                    <Ionicons name="finger-print" size={32} color="#10B981" />
                  </TouchableOpacity>
                );
              }
              return <View key={index} style={styles.key} />;
            }
            if (item === "delete") {
              return (
                <TouchableOpacity
                  key={index}
                  style={styles.key}
                  onPress={handleDelete}
                >
                  <Ionicons
                    name="backspace-outline"
                    size={28}
                    color={isLight ? textColor : "#FFFFFF"}
                  />
                </TouchableOpacity>
              );
            }
            return (
              <TouchableOpacity
                key={index}
                style={styles.key}
                onPress={() => handlePress(item.toString())}
              >
                <Text
                  style={[
                    styles.keyText,
                    { color: isLight ? textColor : "#FFFFFF" },
                  ]}
                >
                  {item}
                </Text>
              </TouchableOpacity>
            );
          },
        )}
      </View>

      {onCancel && (
        <TouchableOpacity style={styles.cancelButton} onPress={onCancel}>
          <Text
            style={{ color: isLight ? subTextColor : "rgba(255,255,255,0.5)" }}
          >
            Hủy bỏ
          </Text>
        </TouchableOpacity>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: "center",
    alignItems: "center",
    paddingTop: 50,
    zIndex: 9999,
    elevation: 10,
  },
  header: {
    alignItems: "center",
    marginBottom: 40,
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    marginTop: 20,
    marginBottom: 10,
  },
  subtitle: {
    fontSize: 16,
  },
  dotsContainer: {
    flexDirection: "row",
    marginBottom: 60,
    gap: 20,
  },
  dot: {
    width: 16,
    height: 16,
    borderRadius: 8,
  },
  keypad: {
    flexDirection: "row",
    flexWrap: "wrap",
    width: width * 0.8,
    justifyContent: "center",
  },
  key: {
    width: (width * 0.8) / 3,
    height: 80,
    justifyContent: "center",
    alignItems: "center",
  },
  keyText: {
    fontSize: 28,
    color: "#FFFFFF",
    fontWeight: "500",
  },
  cancelButton: {
    marginTop: 40,
    padding: 10,
  },
});

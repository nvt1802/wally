import * as Haptics from "expo-haptics";
import { Layers, PlusCircle } from "lucide-react-native";
import React from "react";
import { useTranslation } from "react-i18next";
import { Text, TouchableOpacity, View } from "react-native";

export type EntryMode = "single" | "batch";

interface EntryModeSwitcherProps {
  mode: EntryMode;
  onModeChange: (mode: EntryMode) => void;
  isLight: boolean;
}

export const EntryModeSwitcher: React.FC<EntryModeSwitcherProps> = ({
  mode,
  onModeChange,
  isLight,
}) => {
  const { t } = useTranslation();

  return (
    <View className="px-6 mb-3">
      <View
        className={`flex-row p-1 rounded-2xl ${isLight ? "bg-black/5" : "bg-white/5"}`}
        style={{
          borderWidth: 1,
          borderColor: isLight ? "rgba(0,0,0,0.04)" : "rgba(255,255,255,0.06)",
        }}
      >
        {(["single", "batch"] as const).map((item) => {
          const isActive = mode === item;
          const Icon = item === "single" ? PlusCircle : Layers;
          const label =
            item === "single"
              ? t("transactions.single_mode")
              : t("transactions.batch_mode");

          return (
            <TouchableOpacity
              key={item}
              activeOpacity={0.8}
              onPress={() => {
                if (mode !== item) {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  onModeChange(item);
                }
              }}
              style={{
                flex: 1,
                flexDirection: "row",
                gap: 6,
                paddingVertical: 8,
                borderRadius: 12,
                alignItems: "center",
                justifyContent: "center",
                backgroundColor: isActive
                  ? isLight
                    ? "#FFFFFF"
                    : "rgba(255,255,255,0.14)"
                  : "transparent",
              }}
            >
              <Icon
                size={13}
                color={
                  isActive
                    ? "#06B6D4"
                    : isLight
                      ? "rgba(15,23,42,0.4)"
                      : "rgba(255,255,255,0.4)"
                }
              />
              <Text
                style={{
                  fontSize: 11,
                  fontWeight: "800",
                  color: isActive
                    ? isLight
                      ? "#0F172A"
                      : "#FFFFFF"
                    : isLight
                      ? "rgba(15,23,42,0.45)"
                      : "rgba(255,255,255,0.45)",
                }}
              >
                {label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
};

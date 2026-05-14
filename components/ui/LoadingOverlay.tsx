import React from "react";
import { ActivityIndicator, View, Dimensions, StyleSheet, Modal } from "react-native";
import { BlurView } from "expo-blur";

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get("window");

interface LoadingOverlayProps {
  visible: boolean;
  isLight: boolean;
}

export const LoadingOverlay: React.FC<LoadingOverlayProps> = ({
  visible,
  isLight,
}) => {
  return (
    <Modal transparent visible={visible} animationType="fade">
      <View
        style={{
          flex: 1,
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        <BlurView
          intensity={isLight ? 80 : 60}
          tint={isLight ? "light" : "dark"}
          style={StyleSheet.absoluteFill}
        />
        <View
          style={{
            padding: 24,
            borderRadius: 24,
            backgroundColor: isLight
              ? "rgba(255,255,255,0.8)"
              : "rgba(0,0,0,0.8)",
            shadowColor: "#000",
            shadowOffset: { width: 0, height: 10 },
            shadowOpacity: 0.1,
            shadowRadius: 20,
            elevation: 10,
          }}
        >
          <ActivityIndicator size="large" color="#3B82F6" />
        </View>
      </View>
    </Modal>
  );
};

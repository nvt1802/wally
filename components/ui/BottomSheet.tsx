import { X } from "lucide-react-native";
import React, { useEffect } from "react";
import {
  Dimensions,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import {
  Gesture,
  GestureDetector,
  GestureHandlerRootView,
} from "react-native-gesture-handler";
import Animated, {
  Extrapolation,
  interpolate,
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const { height: SCREEN_HEIGHT } = Dimensions.get("window");

interface BottomSheetProps {
  visible: boolean;
  onClose: () => void;
  title?: string;
  children: React.ReactNode;
}

export function BottomSheet({
  visible,
  onClose,
  title,
  children,
}: BottomSheetProps) {
  const insets = useSafeAreaInsets();
  const translateY = useSharedValue(SCREEN_HEIGHT);
  const context = useSharedValue({ y: 0 });

  useEffect(() => {
    if (visible) {
      translateY.value = withSpring(0);
    } else {
      translateY.value = withTiming(SCREEN_HEIGHT, { duration: 200 });
    }
  }, [visible]);

  const gesture = Gesture.Pan()
    .onStart(() => {
      context.value = { y: translateY.value };
    })
    .onUpdate((event) => {
      translateY.value = event.translationY + context.value.y;
      translateY.value = Math.max(translateY.value, 0);
    })
    .onEnd((event) => {
      if (translateY.value > 120 || event.velocityY > 500) {
        translateY.value = withTiming(SCREEN_HEIGHT, { duration: 150 }, () => {
          runOnJS(onClose)();
        });
      } else {
        translateY.value = withSpring(0, { damping: 15, stiffness: 150 });
      }
    });

  const rStyle = useAnimatedStyle(() => {
    return {
      transform: [{ translateY: translateY.value }],
    };
  });

  const backdropStyle = useAnimatedStyle(() => {
    return {
      opacity: interpolate(
        translateY.value,
        [0, SCREEN_HEIGHT],
        [0.6, 0],
        Extrapolation.CLAMP,
      ),
    };
  });

  return (
    <Modal
      transparent
      visible={visible}
      animationType="none"
      onRequestClose={onClose}
    >
      <GestureHandlerRootView style={{ flex: 1 }}>
        <View style={styles.container}>
          <Pressable style={StyleSheet.absoluteFill} onPress={onClose}>
            <Animated.View
              style={[
                StyleSheet.absoluteFill,
                backdropStyle,
                { backgroundColor: "black" },
              ]}
            />
          </Pressable>

          <Animated.View
            className="bg-[#121212] rounded-t-[40px] border-t border-white/10"
            style={[rStyle, styles.sheet]}
          >
            <GestureDetector gesture={gesture}>
              <View style={styles.headerArea}>
                <View style={styles.handle} />
                <View className="px-6 pt-2 pb-4 flex-row justify-between items-center w-full">
                  <Text className="text-white text-xl font-black">{title}</Text>
                  <TouchableOpacity onPress={onClose} className="p-2">
                    <X size={24} color="white" />
                  </TouchableOpacity>
                </View>
              </View>
            </GestureDetector>

            <View
              className="px-6"
              style={{ paddingBottom: Math.max(insets.bottom, 8) + 8 }}
            >
              {children}
            </View>
          </Animated.View>
        </View>
      </GestureHandlerRootView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "flex-end",
  },
  sheet: {
    maxHeight: SCREEN_HEIGHT * 0.9,
    width: "100%",
    position: "absolute",
    bottom: 0,
  },
  headerArea: {
    width: "100%",
    alignItems: "center",
    paddingTop: 12,
  },
  handle: {
    width: 48,
    height: 5,
    backgroundColor: "rgba(255,255,255,0.1)",
    borderRadius: 3,
    marginBottom: 8,
  },
});

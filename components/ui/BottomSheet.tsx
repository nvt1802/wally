import { BlurView } from "expo-blur";
import { X } from "lucide-react-native";
import React, { useEffect } from "react";
import {
  Dimensions,
  Keyboard,
  Modal,
  Platform,
  Pressable,
  ScrollView,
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

import { useThemeColors } from "../../utils/theme";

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
  const { textColor, iconColor, bgColor, isLight, borderColor } =
    useThemeColors();
  const keyboardHeight = useSharedValue(0);

  useEffect(() => {
    const showEvent = Platform.OS === "ios" ? "keyboardWillShow" : "keyboardDidShow";
    const hideEvent = Platform.OS === "ios" ? "keyboardWillHide" : "keyboardDidHide";

    const showSubscription = Keyboard.addListener(showEvent, (e) => {
      keyboardHeight.value = withTiming(e.endCoordinates.height, {
        duration: 250,
      });
    });
    const hideSubscription = Keyboard.addListener(hideEvent, () => {
      keyboardHeight.value = withTiming(0, { duration: 250 });
    });

    return () => {
      showSubscription.remove();
      hideSubscription.remove();
    };
  }, [keyboardHeight]);

  useEffect(() => {
    if (visible) {
      translateY.value = withSpring(0);
    } else {
      translateY.value = withTiming(SCREEN_HEIGHT, { duration: 200 });
    }
  }, [visible, translateY]);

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
      transform: [{ translateY: translateY.value - keyboardHeight.value }],
      maxHeight: SCREEN_HEIGHT - keyboardHeight.value - (insets.top + 20),
    };
  });

  const backdropStyle = useAnimatedStyle(() => {
    return {
      opacity: interpolate(
        translateY.value,
        [0, SCREEN_HEIGHT],
        [0.95, 0],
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
            className={`${bgColor} rounded-t-[40px] border-t ${borderColor} overflow-hidden`}
            style={[
              rStyle, 
              styles.sheet, 
            ]}
          >
            {/* Blur background for extra isolation */}
            <View style={StyleSheet.absoluteFill}>
              <BlurView
                intensity={95}
                tint={isLight ? "light" : "dark"}
                style={StyleSheet.absoluteFill}
              />
            </View>

            <GestureDetector gesture={gesture}>
              <View style={styles.headerArea}>
                <View
                  style={[
                    styles.handle,
                    {
                      backgroundColor: isLight
                        ? "rgba(0,0,0,0.1)"
                        : "rgba(255,255,255,0.1)",
                    },
                  ]}
                />
                <View className="px-6 pt-2 pb-4 flex-row justify-between items-center w-full">
                  <Text className={`${textColor} text-xl font-black`}>
                    {title}
                  </Text>
                  <TouchableOpacity onPress={onClose} className="p-2">
                    <X size={24} color={iconColor} />
                  </TouchableOpacity>
                </View>
              </View>
            </GestureDetector>

            <ScrollView
              className="px-6"
              contentContainerStyle={{
                paddingBottom: Math.max(insets.bottom, 20) + 20,
              }}
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
            >
              {children}
            </ScrollView>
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
    alignItems: "center",
  },
  sheet: {
    width: "100%",
    flexShrink: 1,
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

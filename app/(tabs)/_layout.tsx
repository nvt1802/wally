import { BlurView } from "expo-blur";
import { Tabs, usePathname, useRouter } from "expo-router";
import {
  History,
  Home,
  Menu,
  Plus,
  Sparkles,
  Wallet,
} from "lucide-react-native";
import {
  Platform,
  Pressable,
  StyleSheet,
  TouchableOpacity,
  View,
  useWindowDimensions,
} from "react-native";

import * as Haptics from "expo-haptics";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";

import { useSettingsStore } from "@/store/useSettingsStore";
import { isLightTheme } from "@/utils/theme";
import { LinearGradient } from "expo-linear-gradient";
import { useTranslation } from "react-i18next";

export default function TabLayout() {
  const { t } = useTranslation();
  const router = useRouter();
  const pathname = usePathname();
  const { appTheme, tabBarColor, tabBarBgColor, showFloatingAI } = useSettingsStore();
  const isLight = isLightTheme(appTheme);
  const { width } = useWindowDimensions();

  // Tablet Optimization: Limit content width and center it
  const MAX_WIDTH = 600;
  const horizontalPadding = width > MAX_WIDTH ? (width - MAX_WIDTH) / 2 : 20;

  // Don't show floating button on the AI Advisor screen itself or if disabled in settings
  const shouldRenderFloatingAI = showFloatingAI && pathname !== "/ai-advisor";

  const handleTabPress = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  };

  return (
    <View style={{ flex: 1 }}>
      <Tabs
        screenOptions={{
          tabBarActiveTintColor: tabBarColor,
          tabBarInactiveTintColor: isLight
            ? "rgba(15, 23, 42, 0.4)"
            : "rgba(255,255,255,0.3)",
          headerShown: false,
          tabBarHideOnKeyboard: true,
          tabBarLabelPosition: "below-icon",
          tabBarLabelStyle: {
            fontSize: 9,
            fontWeight: "800",
            textTransform: "uppercase",
            letterSpacing: 0.5,
            marginBottom: 5,
          },
          tabBarStyle: {
            position: "absolute",
            bottom: 0,
            left: 0,
            right: 0,
            height: Platform.OS === "ios" ? 120 : 100,
            backgroundColor: "transparent",
            borderTopWidth: 0,
            paddingHorizontal: horizontalPadding,
            paddingTop: Platform.OS === "ios" ? 32 : 22,
          },
          tabBarBackground: () => (
            <TabBackground
              width={width}
              horizontalPadding={horizontalPadding}
              isLight={isLight}
              customBgColor={tabBarBgColor}
            />
          ),
        }}
      >
        <Tabs.Screen
          name="index"
          options={{
            title: t("tabs.overview"),
            tabBarIcon: ({ color, focused }) => (
              <Animated.View
                style={focused ? { transform: [{ scale: 1.1 }] } : {}}
              >
                <Home size={22} color={color} strokeWidth={focused ? 2.5 : 2} />
              </Animated.View>
            ),
          }}
          listeners={{
            tabPress: handleTabPress,
          }}
        />
        <Tabs.Screen
          name="accounts"
          options={{
            title: t("tabs.accounts"),
            tabBarIcon: ({ color, focused }) => (
              <Animated.View
                style={focused ? { transform: [{ scale: 1.1 }] } : {}}
              >
                <Wallet
                  size={22}
                  color={color}
                  strokeWidth={focused ? 2.5 : 2}
                />
              </Animated.View>
            ),
          }}
          listeners={{
            tabPress: handleTabPress,
          }}
        />
        <Tabs.Screen
          name="add"
          options={{
            title: t("tabs.add"),
            tabBarLabelStyle: {
              fontSize: 9,
              fontWeight: "800",
              textTransform: "uppercase",
              letterSpacing: 0.5,
              marginBottom: 5,
            },
            tabBarIcon: () => (
              <AddTabButton
                isLight={isLight}
                accentColor={tabBarColor}
                onPress={() => {
                  handleTabPress();
                  router.push("/add");
                }}
              />
            ),
          }}
        />
        <Tabs.Screen
          name="transactions"
          options={{
            title: t("tabs.history"),
            tabBarIcon: ({ color, focused }) => (
              <Animated.View
                style={focused ? { transform: [{ scale: 1.1 }] } : {}}
              >
                <History
                  size={22}
                  color={color}
                  strokeWidth={focused ? 2.5 : 2}
                />
              </Animated.View>
            ),
          }}
          listeners={{
            tabPress: handleTabPress,
          }}
        />
        <Tabs.Screen
          name="settings"
          options={{
            title: t("tabs.more"),
            tabBarIcon: ({ color, focused }) => (
              <Animated.View
                style={focused ? { transform: [{ scale: 1.1 }] } : {}}
              >
                <Menu size={22} color={color} strokeWidth={focused ? 2.5 : 2} />
              </Animated.View>
            ),
          }}
          listeners={{
            tabPress: handleTabPress,
          }}
        />
        {/* Hidden internal screens */}
        <Tabs.Screen name="reports" options={{ href: null }} />
      </Tabs>

      {/* Floating AI Button */}
      {shouldRenderFloatingAI && (
        <TouchableOpacity
          activeOpacity={0.8}
          onPress={() => router.push("/ai-advisor")}
          style={{
            position: "absolute",
            right: horizontalPadding + 10,
            bottom: Platform.OS === "ios" ? 140 : 120,
            zIndex: 100,
          }}
        >
          <LinearGradient
            colors={["#6366F1", "#A855F7"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={{
              width: 56,
              height: 56,
              borderRadius: 28,
              alignItems: "center",
              justifyContent: "center",
              shadowColor: "#6366F1",
              shadowOffset: { width: 0, height: 8 },
              shadowOpacity: 0.4,
              shadowRadius: 12,
              elevation: 10,
              borderWidth: 2,
              borderColor: "rgba(255,255,255,0.2)",
            }}
          >
            <Sparkles size={24} color="white" fill="white" />
          </LinearGradient>
        </TouchableOpacity>
      )}
    </View>
  );
}

function TabBackground({
  width,
  horizontalPadding,
  isLight,
  customBgColor,
}: {
  width: number;
  horizontalPadding: number;
  isLight: boolean;
  customBgColor?: string;
}) {
  const defaultBg = isLight ? "#F8FAFC" : "#0F172A";
  const finalBg = customBgColor || defaultBg;

  return (
    <View style={StyleSheet.absoluteFill}>
      {/* Opaque Background Box - Prevents content from being seen through */}
      <View
        style={{
          position: "absolute",
          bottom: 0,
          left: 0,
          right: 0,
          height: "100%",
          backgroundColor: finalBg,
          borderTopWidth: 1,
          borderTopColor: isLight
            ? "rgba(0,0,0,0.05)"
            : "rgba(255,255,255,0.05)",
        }}
      />

      {/* The Glassmorphic Floating Pill */}
      <View
        style={{
          position: "absolute",
          bottom: Platform.OS === "ios" ? 35 : 15,
          left: horizontalPadding,
          right: horizontalPadding,
          height: 72,
          borderRadius: 36,
          backgroundColor: isLight
            ? "rgba(255,255,255,0.85)"
            : "rgba(30, 41, 59, 0.7)",
          overflow: "hidden",
          borderWidth: 1.5,
          borderColor: isLight
            ? "rgba(15, 23, 42, 0.08)"
            : "rgba(255,255,255,0.12)",
          shadowColor: "#000",
          shadowOffset: { width: 0, height: 12 },
          shadowOpacity: isLight ? 0.15 : 0.4,
          shadowRadius: 24,
          elevation: 12,
        }}
      >
        <BlurView
          intensity={isLight ? 70 : 90}
          tint={isLight ? "light" : "dark"}
          style={StyleSheet.absoluteFill}
        />

        {/* Top Edge Highlight - Creates a 'Glass Edge' effect */}
        <View
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            height: 1,
            backgroundColor: isLight
              ? "rgba(255,255,255,0.5)"
              : "rgba(255,255,255,0.15)",
          }}
        />
      </View>
    </View>
  );
}

function AddTabButton({
  isLight,
  accentColor,
  onPress,
}: {
  isLight: boolean;
  accentColor: string;
  onPress: () => void;
}) {
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const onPressIn = () => {
    scale.value = withSpring(1.2);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
  };

  const onPressOut = () => {
    scale.value = withSpring(1);
  };

  return (
    <Pressable onPressIn={onPressIn} onPressOut={onPressOut} onPress={onPress}>
      <Animated.View style={[animatedStyle]}>
        <LinearGradient
          colors={[accentColor, accentColor + "CC"]} // Slightly transparent version of the same color
          style={{
            width: 52,
            height: 52,
            borderRadius: 26,
            alignItems: "center",
            justifyContent: "center",
            marginTop: -36,
            shadowColor: accentColor,
            shadowOffset: { width: 0, height: 8 },
            shadowOpacity: 0.4,
            shadowRadius: 12,
            elevation: 8,
            borderWidth: 3,
            borderColor: isLight ? "#F8FAFC" : "#0F172A",
          }}
        >
          <Plus size={28} color="white" strokeWidth={3} />
        </LinearGradient>
      </Animated.View>
    </Pressable>
  );
}

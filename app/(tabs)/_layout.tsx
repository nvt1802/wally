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
  StyleSheet,
  TouchableOpacity,
  View,
  useWindowDimensions,
} from "react-native";

import { useSettingsStore } from "@/store/useSettingsStore";
import { isLightTheme } from "@/utils/theme";
import { LinearGradient } from "expo-linear-gradient";
import { useTranslation } from "react-i18next";

export default function TabLayout() {
  const { t } = useTranslation();
  const router = useRouter();
  const pathname = usePathname();
  const { appTheme } = useSettingsStore();
  const isLight = isLightTheme(appTheme);
  const { width } = useWindowDimensions();

  // Tablet Optimization: Limit content width and center it
  const MAX_WIDTH = 600;
  const horizontalPadding = width > MAX_WIDTH ? (width - MAX_WIDTH) / 2 : 20;

  // Don't show floating button on the AI Advisor screen itself
  // Note: Since AI Advisor is now a root screen, this layout won't even render when on that screen.
  const showFloatingAI = pathname !== "/ai-advisor";

  return (
    <View style={{ flex: 1 }}>
      <Tabs
        screenOptions={{
          tabBarActiveTintColor: "#5B7FFF",
          tabBarInactiveTintColor: isLight
            ? "rgba(15, 23, 42, 0.4)"
            : "rgba(255,255,255,0.3)",
          headerShown: false,
          tabBarHideOnKeyboard: true,
          tabBarLabelPosition: "below-icon", // Force labels below icons on tablets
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
            <View style={StyleSheet.absoluteFill}>
              {/* The "Box" part - Full width solid background to hide layout content */}
              <View
                style={{
                  position: "absolute",
                  bottom: 0,
                  left: 0,
                  right: 0,
                  height: "100%",
                  backgroundColor: isLight ? "#F8FAFC" : "#0F172A",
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
                    ? "rgba(255,255,255,0.8)"
                    : "rgba(15, 23, 42, 0.8)",
                  overflow: "hidden",
                  borderWidth: 1,
                  borderColor: isLight
                    ? "rgba(15, 23, 42, 0.1)"
                    : "rgba(255,255,255,0.08)",
                  shadowColor: "#000",
                  shadowOffset: { width: 0, height: 10 },
                  shadowOpacity: 0.2,
                  shadowRadius: 15,
                  elevation: 10,
                }}
              >
                <BlurView
                  intensity={100}
                  tint={isLight ? "light" : "dark"}
                  style={StyleSheet.absoluteFill}
                />
              </View>
            </View>
          ),
        }}
      >
        <Tabs.Screen
          name="index"
          options={{
            title: t("tabs.overview"),
            tabBarIcon: ({ color }) => (
              <Home size={22} color={color} strokeWidth={2} />
            ),
          }}
        />
        <Tabs.Screen
          name="accounts"
          options={{
            title: t("tabs.accounts"),
            tabBarIcon: ({ color }) => (
              <Wallet size={22} color={color} strokeWidth={2} />
            ),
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
              marginTop: 4, // Push label down slightly
            },
            tabBarIcon: ({ color }) => (
              <View
                style={{
                  backgroundColor: "#5B7FFF",
                  width: 48,
                  height: 48,
                  borderRadius: 24,
                  alignItems: "center",
                  justifyContent: "center",
                  marginTop: -32, // Move button up to clear space for label
                  shadowColor: "#5B7FFF",
                  shadowOffset: { width: 0, height: 6 },
                  shadowOpacity: 0.4,
                  shadowRadius: 10,
                  elevation: 8,
                  borderWidth: 3,
                  borderColor: isLight ? "#F8FAFC" : "#0F172A",
                }}
              >
                <Plus size={26} color="white" strokeWidth={4} />
              </View>
            ),
          }}
        />
        <Tabs.Screen
          name="transactions"
          options={{
            title: t("tabs.history"),
            tabBarIcon: ({ color }) => (
              <History size={22} color={color} strokeWidth={2} />
            ),
          }}
        />
        <Tabs.Screen
          name="settings"
          options={{
            title: t("tabs.more"),
            tabBarIcon: ({ color }) => (
              <Menu size={22} color={color} strokeWidth={2} />
            ),
          }}
        />
        {/* Hidden internal screens */}
        <Tabs.Screen
          name="reports"
          options={{ href: null }}
        />
      </Tabs>

      {/* Floating AI Button */}
      {showFloatingAI && (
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

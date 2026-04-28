import {
  DarkTheme,
  DefaultTheme,
  ThemeProvider,
} from "@react-navigation/native";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import React, { useEffect } from "react";
import "react-native-reanimated";
import "../global.css";

import { Toast } from "@/components/ui/Toast";
import { initDb } from "@/db/client";
import { seedData } from "@/db/seeds";
import { useColorScheme } from "@/hooks/use-color-scheme";
import { useAccountStore } from "@/store/useAccountStore";
import { useAuthStore } from "@/store/useAuthStore";
import { auth } from "@/lib/firebase";
import { onAuthStateChanged } from "firebase/auth";
import { SyncService } from "@/services/SyncService";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { useSecurityStore } from "@/store/useSecurityStore";
import { PinScreen } from "@/components/security/PinScreen";

export const unstable_settings = {
  anchor: "(tabs)",
};

export default function RootLayout() {
  const [isReady, setIsReady] = React.useState(false);
  const colorScheme = useColorScheme();
  const { checkMaturity } = useAccountStore();
  const { setUser, setLoading } = useAuthStore();
  const { checkPinStatus, isPinEnabled, isUnlocked } = useSecurityStore();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setUser(user);
      setLoading(false);
      if (user) {
        // Auto sync when app starts and user is logged in
        SyncService.sync().catch(console.error);
      }
    });

    checkPinStatus();
    return () => unsubscribe();
  }, [setUser, setLoading, checkPinStatus]);

  useEffect(() => {
    const setup = async () => {
      try {
        await initDb();
        await seedData();
        await checkMaturity();
        setIsReady(true);
      } catch (error) {
        console.error("Failed to initialize app:", error);
      }
    };
    setup();
  }, [checkMaturity]);

  if (!isReady) {
    return null; // Or a splash screen
  }

  // Nếu đã bật PIN và chưa mở khóa, hiện màn hình PIN
  if (isPinEnabled && !isUnlocked) {
    return <PinScreen mode="verify" />;
  }

  const customTheme = {
    ...(colorScheme === "dark" ? DarkTheme : DefaultTheme),
    colors: {
      ...(colorScheme === "dark" ? DarkTheme.colors : DefaultTheme.colors),
      background: "#0F172A",
    },
  };

  return (
    <GestureHandlerRootView style={{ flex: 1, backgroundColor: "#0F172A" }}>
      <ThemeProvider value={customTheme}>
        <Stack screenOptions={{ contentStyle: { backgroundColor: "#0F172A" } }}>
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen name="categories" options={{ headerShown: false }} />
          <Stack.Screen
            name="modal"
            options={{ presentation: "modal", title: "Details" }}
          />
        </Stack>
        <Toast />
        <StatusBar style="light" />
      </ThemeProvider>
    </GestureHandlerRootView>
  );
}

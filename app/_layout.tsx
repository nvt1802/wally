import {
  DarkTheme,
  DefaultTheme,
  ThemeProvider,
} from "@react-navigation/native";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import * as React from "react";
import { useEffect, useRef } from "react";
import { AppState } from "react-native";
import "react-native-reanimated";
import "../global.css";
import "./../lib/i18n";

import { LevelUpModal } from "@/components/modals/LevelUpModal";
import { BiometricAuth } from "@/components/security/BiometricAuth";
import { PinScreen } from "@/components/security/PinScreen";
import { Toast } from "@/components/ui/Toast";
import { initDb } from "@/db/client";
import { seedData } from "@/db/seeds";
import { useColorScheme } from "@/hooks/use-color-scheme";
import { auth } from "@/lib/firebase";
import { AchievementService } from "@/services/AchievementService";
import { LocationService } from "@/services/LocationService";
import { RecurringService } from "@/services/RecurringService";
import { SyncService } from "@/services/SyncService";
import { useAccountStore } from "@/store/useAccountStore";
import { useAchievementStore } from "@/store/useAchievementStore";
import { useAuthStore } from "@/store/useAuthStore";
import { useBudgetStore } from "@/store/useBudgetStore";
import { useCategoryStore } from "@/store/useCategoryStore";
import { useSecurityStore } from "@/store/useSecurityStore";
import { useSettingsStore } from "@/store/useSettingsStore";
import { useTransactionStore } from "@/store/useTransactionStore";
import { useWalletStore } from "@/store/useWalletStore";
import { updateWidgets } from "@/utils/widget-sync";
import Constants, { ExecutionEnvironment } from "expo-constants";
import {
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithCredential,
} from "firebase/auth";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { checkForUpdates, UpdateConfig } from "@/services/UpdateService";
import { UpdateModal } from "@/components/modals/UpdateModal";

export const unstable_settings = {
  anchor: "(tabs)",
};

// Register background tasks outside of component
LocationService.registerTasks();

export default function RootLayout() {
  const [isReady, setIsReady] = React.useState(false);
  const colorScheme = useColorScheme();
  const { checkMaturity } = useAccountStore();
  const {
    user,
    setUser,
    setLoading,
    isLoading: isAuthLoading,
  } = useAuthStore();
  const {
    checkPinStatus,
    isPinEnabled,
    isUnlocked,
    isBiometricEnabled,
    isBiometricSupported,
    setUnlocked,
    lastBackgroundTime,
    updateBackgroundTime,
    lockApp,
    AUTH_TIMEOUT,
  } = useSecurityStore();

  const [updateConfig, setUpdateConfig] = React.useState<UpdateConfig | null>(
    null,
  );

  const appState = useRef(AppState.currentState);

  useEffect(() => {
    const subscription = AppState.addEventListener("change", (nextAppState) => {
      if (
        appState.current.match(/inactive|background/) &&
        nextAppState === "active"
      ) {
        // App has come to the foreground
        if (isPinEnabled && lastBackgroundTime) {
          const currentTime = Date.now();
          const timeElapsed = currentTime - lastBackgroundTime;

          if (timeElapsed > AUTH_TIMEOUT) {
            console.log("Auto-locking app due to timeout");
            lockApp();
          }
        }
      }

      if (nextAppState === "background" || nextAppState === "inactive") {
        // App is going to background
        updateBackgroundTime(Date.now());
      }

      appState.current = nextAppState;
    });

    return () => {
      subscription.remove();
    };
  }, [
    isPinEnabled,
    lastBackgroundTime,
    lockApp,
    updateBackgroundTime,
    AUTH_TIMEOUT,
  ]);

  const [authMode, setAuthMode] = React.useState<"biometric" | "pin">(
    "biometric",
  );

  useEffect(() => {
    // Reset authMode khi pinEnabled được check
    if (isPinEnabled && isBiometricEnabled && isBiometricSupported) {
      setAuthMode("biometric");
    } else {
      setAuthMode("pin");
    }
  }, [isPinEnabled, isBiometricEnabled, isBiometricSupported]);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      // Nếu không có user, thử đăng nhập silent với Google
      if (
        !user &&
        Constants.executionEnvironment !== ExecutionEnvironment.StoreClient
      ) {
        try {
          const { GoogleSignin } =
            await import("@react-native-google-signin/google-signin");
          GoogleSignin.configure({
            webClientId: process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID,
          });

          const hasPreviousSignIn = await GoogleSignin.hasPlayServices();
          if (hasPreviousSignIn) {
            const silentUser = await GoogleSignin.signInSilently();
            if (silentUser.data?.idToken) {
              const credential = GoogleAuthProvider.credential(
                silentUser.data.idToken,
              );
              await signInWithCredential(auth, credential);
              return; // onAuthStateChanged sẽ tự gọi lại khi signIn thành công
            }
          }
        } catch (error) {
          console.log("Silent sign-in failed or no user found:", error);
        }
      }

      setUser(user);
      setLoading(false);
    });

    checkPinStatus();
    return () => unsubscribe();
  }, [setUser, setLoading, checkPinStatus]);

  // Sync and Init achievements when user is logged in and DB is ready
  useEffect(() => {
    const handleInitialSync = async () => {
      if (user && isReady) {
        try {
          await SyncService.sync();
          // After sync, refresh all stores to reflect new data
          const currentMonth = new Date().toISOString().substring(0, 7);
          await Promise.all([
            useAccountStore.getState().fetchAccounts(),
            useTransactionStore.getState().fetchTransactions(currentMonth),
            useCategoryStore.getState().fetchCategories(),
            useBudgetStore.getState().fetchBudget(currentMonth),
            useWalletStore.getState().fetchData(),
            useAchievementStore.getState().fetchData(),
            useSettingsStore.getState().fetchSettings(),
          ]);

          // Run initialization and checkin sequentially after data is loaded
          await AchievementService.initDefaultAchievements();
          await AchievementService.handleDailyCheckin();
        } catch (error) {
          console.error("Initial sync/refresh failed:", error);
        }
      }
    };

    if (user && isReady) {
      handleInitialSync();
    } else if (!user && isReady) {
      // Fetch local settings for non-authenticated users
      useSettingsStore.getState().fetchSettings();
      // Reset other strictly cloud-dependent stores if needed
      useAchievementStore.getState().reset();
    }
  }, [isReady, user]);

  // Init Geofencing
  const { locationReminderEnabled } = useSettingsStore();
  useEffect(() => {
    if (isReady) {
      const initLocation = async () => {
        if (locationReminderEnabled) {
          const hasPermission = await LocationService.requestPermissions();
          if (hasPermission) {
            await LocationService.startGeofencing();
          }
        } else {
          await LocationService.stopGeofencing();
        }
      };
      initLocation();
    }
  }, [isReady, locationReminderEnabled, user]);

  useEffect(() => {
    const setup = async () => {
      try {
        await initDb();
        await seedData();
        await checkMaturity();
        await RecurringService.checkAndProcess();
        updateWidgets().catch(console.error);
        setIsReady(true);
      } catch (error) {
        console.error("Failed to initialize app:", error);
      }
    };
    setup();
  }, [checkMaturity]);

  useEffect(() => {
    if (isReady) {
      const checkUpdate = async () => {
        try {
          const config = await checkForUpdates();
          if (config?.hasUpdate) {
            setUpdateConfig(config);
          }
        } catch (error) {
          console.log("Check update failed:", error);
        }
      };
      checkUpdate();
    }
  }, [isReady]);

  if (!isReady || isAuthLoading) {
    return null;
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
        <Stack
          screenOptions={{
            headerShown: false,
            contentStyle: { backgroundColor: "#0F172A" },
          }}
        >
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="categories" />
          <Stack.Screen name="reports" />
          <Stack.Screen name="goals" />
          <Stack.Screen name="ai-advisor" />
          <Stack.Screen
            name="home-layout-settings"
            options={{ animation: "slide_from_right" }}
          />
          <Stack.Screen
            name="account-form"
            options={{ animation: "slide_from_right" }}
          />
          <Stack.Screen
            name="transaction-form"
            options={{ animation: "slide_from_right" }}
          />
          <Stack.Screen
            name="modal"
            options={{
              headerShown: true,
              presentation: "modal",
              title: "Details",
            }}
          />
          <Stack.Screen
            name="badges"
            options={{ animation: "slide_from_right" }}
          />
          <Stack.Screen
            name="rewards"
            options={{ animation: "slide_from_right" }}
          />
          <Stack.Screen
            name="profile"
            options={{ animation: "slide_from_right" }}
          />
        </Stack>
        <StatusBar style="light" />
        <Toast />
        {/* Security Overlays */}
        {isPinEnabled &&
          !isUnlocked &&
          (authMode === "biometric" &&
          isBiometricEnabled &&
          isBiometricSupported ? (
            <BiometricAuth
              onSuccess={() => setUnlocked(true)}
              onUsePin={() => setAuthMode("pin")}
            />
          ) : (
            <PinScreen mode="verify" disableAutoBiometric={true} />
          ))}

        <LevelUpModal />

        {updateConfig && (
          <UpdateModal
            visible={!!updateConfig}
            config={updateConfig}
            onClose={() => setUpdateConfig(null)}
          />
        )}
      </ThemeProvider>
    </GestureHandlerRootView>
  );
}

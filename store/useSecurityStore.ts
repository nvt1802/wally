import * as SecureStore from "expo-secure-store";
import { create } from "zustand";

import * as LocalAuthentication from "expo-local-authentication";
interface SecurityState {
  isPinEnabled: boolean;
  isUnlocked: boolean;
  isBiometricSupported: boolean;
  isBiometricEnabled: boolean;
  lastBackgroundTime: number | null;
  AUTH_TIMEOUT: number; // in milliseconds
  setPinEnabled: (enabled: boolean) => Promise<void>;
  setUnlocked: (unlocked: boolean) => void;
  savePin: (pin: string) => Promise<void>;
  verifyPin: (pin: string) => Promise<boolean>;
  checkPinStatus: () => Promise<void>;
  setBiometricEnabled: (enabled: boolean) => Promise<void>;
  checkBiometricSupport: () => Promise<void>;
  authenticateBiometric: () => Promise<boolean>;
  updateBackgroundTime: (time: number | null) => void;
  lockApp: () => void;
  resetSecurity: () => Promise<void>;
}

export const useSecurityStore = create<SecurityState>((set, get) => ({
  isPinEnabled: false,
  isUnlocked: false,
  isBiometricSupported: false,
  isBiometricEnabled: false,
  lastBackgroundTime: null,
  AUTH_TIMEOUT: 2 * 60 * 1000, // 2 minutes timeout for auto-lock

  setPinEnabled: async (enabled) => {
    await SecureStore.setItemAsync("pin_enabled", enabled ? "true" : "false");
    set({ isPinEnabled: enabled });
  },

  setUnlocked: (unlocked) => set({ isUnlocked: unlocked }),

  updateBackgroundTime: (time) => set({ lastBackgroundTime: time }),

  lockApp: () => set({ isUnlocked: false }),

  savePin: async (pin) => {
    await SecureStore.setItemAsync("user_pin", pin);
  },

  verifyPin: async (pin) => {
    const savedPin = await SecureStore.getItemAsync("user_pin");
    return savedPin === pin;
  },

  checkPinStatus: async () => {
    try {
      const enabled = await SecureStore.getItemAsync("pin_enabled");
      const hasPin = await SecureStore.getItemAsync("user_pin");
      const bioEnabled = await SecureStore.getItemAsync("biometric_enabled");

      set({
        isPinEnabled: enabled === "true" && hasPin !== null,
        isBiometricEnabled: bioEnabled === "true",
      });

      // Kiểm tra hỗ trợ phần cứng ngay khi khởi tạo
      await get().checkBiometricSupport();
    } catch (error) {
      console.error("Failed to check security status:", error);
      set({ isPinEnabled: false, isBiometricEnabled: false });
    }
  },

  setBiometricEnabled: async (enabled) => {
    await SecureStore.setItemAsync(
      "biometric_enabled",
      enabled ? "true" : "false",
    );
    set({ isBiometricEnabled: enabled });
  },

  checkBiometricSupport: async () => {
    const compatible = await LocalAuthentication.hasHardwareAsync();
    const enrolled = await LocalAuthentication.isEnrolledAsync();
    set({ isBiometricSupported: compatible && enrolled });
  },

  authenticateBiometric: async () => {
    const result = await LocalAuthentication.authenticateAsync({
      promptMessage: "Xác thực để mở khóa Wally",
      fallbackLabel: "Nhập mã PIN",
      disableDeviceFallback: false,
    });

    if (result.success) {
      set({ isUnlocked: true });
      return true;
    }
    return false;
  },

  resetSecurity: async () => {
    try {
      await SecureStore.deleteItemAsync("pin_enabled");
      await SecureStore.deleteItemAsync("user_pin");
      await SecureStore.deleteItemAsync("biometric_enabled");
      set({
        isPinEnabled: false,
        isUnlocked: false,
        isBiometricEnabled: false,
      });
    } catch (error) {
      console.error("Failed to reset security:", error);
    }
  },
}));

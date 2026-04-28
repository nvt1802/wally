import { create } from 'zustand';
import * as SecureStore from 'expo-secure-store';

interface SecurityState {
  isPinEnabled: boolean;
  isUnlocked: boolean;
  setPinEnabled: (enabled: boolean) => Promise<void>;
  setUnlocked: (unlocked: boolean) => void;
  savePin: (pin: string) => Promise<void>;
  verifyPin: (pin: string) => Promise<boolean>;
  checkPinStatus: () => Promise<void>;
}

export const useSecurityStore = create<SecurityState>((set) => ({
  isPinEnabled: false,
  isUnlocked: false,
  
  setPinEnabled: async (enabled) => {
    await SecureStore.setItemAsync('pin_enabled', enabled ? 'true' : 'false');
    set({ isPinEnabled: enabled });
  },

  setUnlocked: (unlocked) => set({ isUnlocked: unlocked }),

  savePin: async (pin) => {
    await SecureStore.setItemAsync('user_pin', pin);
  },

  verifyPin: async (pin) => {
    const savedPin = await SecureStore.getItemAsync('user_pin');
    return savedPin === pin;
  },

  checkPinStatus: async () => {
    try {
      const enabled = await SecureStore.getItemAsync('pin_enabled');
      const hasPin = await SecureStore.getItemAsync('user_pin');
      set({ isPinEnabled: enabled === 'true' && hasPin !== null });
    } catch (error) {
      console.error("Failed to check PIN status:", error);
      set({ isPinEnabled: false });
    }
  },
}));

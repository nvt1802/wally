import { create } from "zustand";
import {
  Achievement,
  AchievementService,
  UserProgress,
} from "../services/AchievementService";

import { Reward } from "../constants/rewards";

interface AchievementState {
  progress: UserProgress | null;
  achievements: Achievement[];
  isLoading: boolean;
  newLevelData: { level: number; reward?: Reward } | null;
  fetchData: () => Promise<void>;
  showLevelUp: (level: number, reward?: Reward) => void;
  hideLevelUp: () => void;
  reset: () => void;
}

export const useAchievementStore = create<AchievementState>((set) => ({
  progress: null,
  achievements: [],
  isLoading: false,
  newLevelData: null,

  fetchData: async () => {
    set({ isLoading: true });
    try {
      const [progress, achievements] = await Promise.all([
        AchievementService.getUserProgress(),
        AchievementService.getAchievements(),
      ]);
      set({ progress, achievements, isLoading: false });
    } catch (error) {
      console.error("Failed to fetch achievement data:", error);
      set({ isLoading: false });
    }
  },

  showLevelUp: (level: number, reward?: Reward) => set({ newLevelData: { level, reward } }),
  hideLevelUp: () => set({ newLevelData: null }),
  reset: () => set({ progress: null, achievements: [], newLevelData: null, isLoading: false }),
}));

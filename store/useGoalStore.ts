import * as Crypto from "expo-crypto";
import { create } from "zustand";
import { getDb } from "../db/client";
import { AchievementService } from "../services/AchievementService";
import { SyncService } from "../services/SyncService";
import { Goal } from "../types";

interface GoalState {
  goals: Goal[];
  isLoading: boolean;
  fetchGoals: () => Promise<void>;
  addGoal: (
    goal: Omit<
      Goal,
      "id" | "createdAt" | "updatedAt" | "currentAmount" | "status"
    >,
  ) => Promise<void>;
  updateGoalAmount: (id: string, amount: number) => Promise<void>;
  deleteGoal: (id: string) => Promise<void>;
  completeGoal: (id: string) => Promise<void>;
}

export const useGoalStore = create<GoalState>((set, get) => ({
  goals: [],
  isLoading: false,

  fetchGoals: async () => {
    set({ isLoading: true });
    try {
      const db = await getDb();
      const result = await db.getAllAsync<any>(
        "SELECT * FROM goals WHERE is_deleted = 0 ORDER BY created_at DESC",
      );

      const formatted: Goal[] = result.map((row: any) => ({
        id: row.id,
        name: row.name,
        targetAmount: row.target_amount,
        currentAmount: row.current_amount,
        deadline: row.deadline,
        color: row.color,
        icon: row.icon,
        status: row.status as "active" | "completed",
        createdAt: row.created_at,
        updatedAt: row.updated_at,
      }));

      set({ goals: formatted });
    } catch (error) {
      console.error("Failed to fetch goals:", error);
    } finally {
      set({ isLoading: false });
    }
  },

  addGoal: async (data) => {
    try {
      const db = await getDb();
      const id = Crypto.randomUUID();
      const now = new Date().toISOString();

      await db.runAsync(
        `INSERT INTO goals (id, name, target_amount, current_amount, deadline, color, icon, status, created_at, updated_at) 
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          id,
          data.name,
          data.targetAmount,
          0,
          data.deadline || null,
          data.color,
          data.icon,
          "active",
          now,
          now,
        ],
      );

      await get().fetchGoals();
      SyncService.sync().catch(console.error);

      // Update Achievements & XP
      AchievementService.updateProgress("count_goals", 1).catch(console.error);
      AchievementService.addExperience(50).catch(console.error);
    } catch (error) {
      console.error("Failed to add goal:", error);
      throw error;
    }
  },

  updateGoalAmount: async (id, amount) => {
    try {
      const db = await getDb();
      const now = new Date().toISOString();

      await db.runAsync(
        "UPDATE goals SET current_amount = current_amount + ?, updated_at = ? WHERE id = ?",
        [amount, now, id],
      );

      await get().fetchGoals();
      SyncService.sync().catch(console.error);
    } catch (error) {
      console.error("Failed to update goal amount:", error);
      throw error;
    }
  },

  deleteGoal: async (id) => {
    try {
      const db = await getDb();
      const now = new Date().toISOString();
      await db.runAsync(
        "UPDATE goals SET is_deleted = 1, updated_at = ? WHERE id = ?",
        [now, id],
      );
      await get().fetchGoals();
      SyncService.sync().catch(console.error);
    } catch (error) {
      console.error("Failed to delete goal:", error);
      throw error;
    }
  },

  completeGoal: async (id) => {
    try {
      const db = await getDb();
      const now = new Date().toISOString();
      await db.runAsync(
        "UPDATE goals SET status = 'completed', updated_at = ? WHERE id = ?",
        [now, id],
      );
      await get().fetchGoals();
      SyncService.sync().catch(console.error);

      // Reward XP for completing goal
      AchievementService.addExperience(100).catch(console.error);
    } catch (error) {
      console.error("Failed to complete goal:", error);
      throw error;
    }
  },
}));

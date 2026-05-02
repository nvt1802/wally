import { create } from "zustand";
import { getDb } from "../db/client";
import { SyncService } from "../services/SyncService";
import { Budget } from "../types";

interface BudgetState {
  currentBudget: Budget | null;
  isLoading: boolean;
  fetchBudget: (month: string) => Promise<void>;
  saveBudget: (month: string, amount: number) => Promise<void>;
}

export const useBudgetStore = create<BudgetState>((set, get) => ({
  currentBudget: null,
  isLoading: false,
  fetchBudget: async (month) => {
    set({ isLoading: true });
    try {
      const db = await getDb();
      const result = await db.getAllAsync<Budget>(
        "SELECT * FROM budgets WHERE month = ? AND is_deleted = 0",
        [month],
      );
      set({ currentBudget: result[0] || null });
    } catch (error) {
      console.error("Failed to fetch budget:", error);
    } finally {
      set({ isLoading: false });
    }
  },
  saveBudget: async (month, amount) => {
    try {
      const db = await getDb();
      const now = new Date().toISOString();
      const existing = await db.getAllAsync<Budget>(
        "SELECT * FROM budgets WHERE month = ? AND is_deleted = 0",
        [month],
      );

      if (existing.length > 0) {
        await db.runAsync(
          "UPDATE budgets SET amount = ?, updated_at = ? WHERE month = ?",
          [amount, now, month],
        );
      } else {
        const id = Math.random().toString(36).substring(2, 15);
        await db.runAsync(
          "INSERT INTO budgets (id, month, amount, created_at, updated_at) VALUES (?, ?, ?, ?, ?)",
          [id, month, amount, now, now],
        );
      }

      await get().fetchBudget(month);
      SyncService.sync().catch(console.error);
    } catch (error) {
      console.error("Failed to save budget:", error);
      throw error;
    }
  },
}));

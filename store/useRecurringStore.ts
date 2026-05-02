import * as Crypto from "expo-crypto";
import { create } from "zustand";
import { getDb } from "../db/client";
import { RecurringFrequency, RecurringTransaction } from "../types";

interface RecurringState {
  recurringTransactions: RecurringTransaction[];
  isLoading: boolean;
  fetchRecurring: () => Promise<void>;
  addRecurring: (
    recurring: Omit<
      RecurringTransaction,
      "id" | "createdAt" | "updatedAt" | "nextDate" | "isActive"
    >,
  ) => Promise<void>;
  updateRecurring: (
    id: string,
    recurring: Partial<RecurringTransaction>,
  ) => Promise<void>;
  deleteRecurring: (id: string) => Promise<void>;
  toggleRecurring: (id: string, isActive: boolean) => Promise<void>;
}

export const useRecurringStore = create<RecurringState>((set, get) => ({
  recurringTransactions: [],
  isLoading: false,

  fetchRecurring: async () => {
    set({ isLoading: true });
    try {
      const db = await getDb();
      const result = await db.getAllAsync(
        "SELECT * FROM recurring_transactions WHERE is_deleted = 0 ORDER BY created_at DESC",
      );

      const formatted: RecurringTransaction[] = result.map((row: any) => ({
        id: row.id,
        type: row.type,
        amount: row.amount,
        accountId: row.account_id,
        toAccountId: row.to_account_id,
        categoryId: row.category_id,
        note: row.note,
        frequency: row.frequency as RecurringFrequency,
        startDate: row.start_date,
        nextDate: row.next_date,
        isActive: row.is_active === 1,
        createdAt: row.created_at,
        updatedAt: row.updated_at,
      }));

      set({ recurringTransactions: formatted });
    } catch (error) {
      console.error("Failed to fetch recurring transactions:", error);
    } finally {
      set({ isLoading: false });
    }
  },

  addRecurring: async (data) => {
    try {
      const db = await getDb();
      const id = Crypto.randomUUID();
      const now = new Date().toISOString();

      // Calculate initial nextDate
      const nextDate = data.startDate;

      await db.runAsync(
        `INSERT INTO recurring_transactions (
          id, type, amount, account_id, to_account_id, category_id, note, 
          frequency, start_date, next_date, is_active, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?)`,
        [
          id,
          data.type,
          data.amount,
          data.accountId,
          data.toAccountId || null,
          data.categoryId || null,
          data.note,
          data.frequency,
          data.startDate,
          nextDate,
          now,
          now,
        ],
      );

      await get().fetchRecurring();
    } catch (error) {
      console.error("Failed to add recurring transaction:", error);
      throw error;
    }
  },

  updateRecurring: async (id, data) => {
    try {
      const db = await getDb();
      const now = new Date().toISOString();

      const sets = [];
      const params = [];

      if (data.type) {
        sets.push("type = ?");
        params.push(data.type);
      }
      if (data.amount !== undefined) {
        sets.push("amount = ?");
        params.push(data.amount);
      }
      if (data.accountId) {
        sets.push("account_id = ?");
        params.push(data.accountId);
      }
      if (data.toAccountId !== undefined) {
        sets.push("to_account_id = ?");
        params.push(data.toAccountId);
      }
      if (data.categoryId !== undefined) {
        sets.push("category_id = ?");
        params.push(data.categoryId);
      }
      if (data.note !== undefined) {
        sets.push("note = ?");
        params.push(data.note);
      }
      if (data.frequency) {
        sets.push("frequency = ?");
        params.push(data.frequency);
      }
      if (data.nextDate) {
        sets.push("next_date = ?");
        params.push(data.nextDate);
      }

      sets.push("updated_at = ?");
      params.push(now);
      params.push(id);

      await db.runAsync(
        `UPDATE recurring_transactions SET ${sets.join(", ")} WHERE id = ?`,
        params,
      );

      await get().fetchRecurring();
    } catch (error) {
      console.error("Failed to update recurring transaction:", error);
      throw error;
    }
  },

  deleteRecurring: async (id) => {
    try {
      const db = await getDb();
      await db.runAsync(
        "UPDATE recurring_transactions SET is_deleted = 1, updated_at = ? WHERE id = ?",
        [new Date().toISOString(), id],
      );
      await get().fetchRecurring();
    } catch (error) {
      console.error("Failed to delete recurring transaction:", error);
      throw error;
    }
  },

  toggleRecurring: async (id, isActive) => {
    try {
      const db = await getDb();
      await db.runAsync(
        "UPDATE recurring_transactions SET is_active = ?, updated_at = ? WHERE id = ?",
        [isActive ? 1 : 0, new Date().toISOString(), id],
      );
      await get().fetchRecurring();
    } catch (error) {
      console.error("Failed to toggle recurring transaction:", error);
      throw error;
    }
  },
}));

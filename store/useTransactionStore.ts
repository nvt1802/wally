import i18n from "@/lib/i18n";
import { formatCurrency } from "@/utils/format";
import { updateWidgets } from "@/utils/widget-sync";
import * as Crypto from "expo-crypto";
import { create } from "zustand";
import { getDb } from "../db/client";
import {
  AchievementService,
  calculateTransactionXP,
} from "../services/AchievementService";
import { SyncService } from "../services/SyncService";
import { Transaction, TransactionType } from "../types";
import { useAccountStore } from "./useAccountStore";
import { useSettingsStore } from "./useSettingsStore";
import { useToastStore } from "./useToastStore";

interface TransactionState {
  transactions: Transaction[];
  isLoading: boolean;
  fetchTransactions: (month?: string) => Promise<void>;
  addTransaction: (
    transaction: Omit<Transaction, "id" | "createdAt" | "updatedAt">,
  ) => Promise<void>;
  addTransactionsBatch: (
    transactions: Omit<Transaction, "id" | "createdAt" | "updatedAt">[],
  ) => Promise<void>;
  updateTransaction: (
    id: string,
    transaction: Omit<Transaction, "id" | "createdAt" | "updatedAt">,
  ) => Promise<void>;
  deleteTransaction: (id: string) => Promise<void>;
  fetchTransactionById: (id: string) => Promise<Transaction | null>;
  getMonthlyStats: (
    month: string,
  ) => Promise<{ income: number; expense: number }>;
}

export const useTransactionStore = create<TransactionState>((set, get) => ({
  transactions: [],
  isLoading: false,

  fetchTransactions: async (month) => {
    set({ isLoading: true });
    try {
      const db = await getDb();
      let query = "SELECT * FROM transactions WHERE is_deleted = 0";
      let params: any[] = [];

      if (month) {
        query += " AND strftime('%Y-%m', date) = ?";
        params.push(month);
      }

      query += " ORDER BY date DESC, created_at DESC";

      const result = await db.getAllAsync(query, params);

      const formatted: Transaction[] = result.map((row: any) => ({
        id: row.id,
        type: row.type as TransactionType,
        amount: row.amount,
        accountId: row.account_id,
        toAccountId: row.to_account_id,
        categoryId: row.category_id,
        note: row.note,
        date: row.date,
        excludeFromReport: row.exclude_from_report === 1,
        walletId: row.wallet_id || row.walletId,
        createdBy: row.created_by || row.createdBy,
        createdAt: row.created_at,
        updatedAt: row.updated_at,
      }));

      set({ transactions: formatted });
    } catch (error) {
      console.error("Failed to fetch transactions:", error);
    } finally {
      set({ isLoading: false });
    }
  },

  addTransaction: async (data) => {
    try {
      const db = await getDb();
      const id = Crypto.randomUUID();
      const now = new Date().toISOString();

      await db.withTransactionAsync(async () => {
        // 1. Insert transaction
        await db.runAsync(
          `INSERT INTO transactions (id, type, amount, account_id, to_account_id, category_id, note, date, exclude_from_report, wallet_id, created_by, created_at, updated_at) 
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            id,
            data.type,
            data.amount,
            data.accountId,
            data.toAccountId || null,
            data.categoryId || null,
            data.note,
            data.date,
            data.excludeFromReport ? 1 : 0,
            data.walletId || null,
            data.createdBy || null,
            now,
            now,
          ],
        );

        // 2. Update account balance and updated_at (to trigger sync)
        const nowAt = new Date().toISOString();
        if (data.type === "income") {
          await db.runAsync(
            "UPDATE accounts SET current_balance = current_balance + ?, updated_at = ? WHERE id = ?",
            [data.amount, nowAt, data.accountId],
          );
        } else if (data.type === "expense") {
          await db.runAsync(
            "UPDATE accounts SET current_balance = current_balance - ?, updated_at = ? WHERE id = ?",
            [data.amount, nowAt, data.accountId],
          );
        } else if (data.type === "transfer" && data.toAccountId) {
          await db.runAsync(
            "UPDATE accounts SET current_balance = current_balance - ?, updated_at = ? WHERE id = ?",
            [data.amount, nowAt, data.accountId],
          );
          await db.runAsync(
            "UPDATE accounts SET current_balance = current_balance + ?, updated_at = ? WHERE id = ?",
            [data.amount, nowAt, data.toAccountId],
          );
        }
      });

      // Refresh current view (filtered by month)
      const month = data.date.substring(0, 7);
      await get().fetchTransactions(month);
      await useAccountStore.getState().fetchAccounts();

      // Trigger background sync
      SyncService.sync().catch(console.error);

      // Update Achievements & XP
      AchievementService.updateProgress("count_transactions", 1).catch(
        console.error,
      );

      const xpReward = calculateTransactionXP(data.amount);
      AchievementService.addExperience(xpReward).catch(console.error);

      // Check Daily Spending Limit
      if (data.type === "expense") {
        const { dailySpendingLimit } = useSettingsStore.getState();
        if (dailySpendingLimit > 0) {
          const today = data.date; // Use the transaction date
          const todayResult = await db.getFirstAsync<{ total: number }>(
            "SELECT SUM(amount) as total FROM transactions WHERE is_deleted = 0 AND COALESCE(exclude_from_report, 0) = 0 AND type = 'expense' AND date(date) = date(?)",
            [today],
          );
          const currentTotal = todayResult?.total || 0;
          if (currentTotal > dailySpendingLimit) {
            useToastStore.getState().showToast(
              i18n.t("settings.daily_limit_exceeded", {
                limit: formatCurrency(dailySpendingLimit),
              }),
              "info",
            );
          }
        }
      }

      // Update Widgets
      updateWidgets().catch(console.error);
    } catch (error) {
      console.error("Failed to add transaction:", error);
      throw error;
    }
  },

  addTransactionsBatch: async (items) => {
    if (!items || items.length === 0) return;

    try {
      const db = await getDb();
      const now = new Date().toISOString();

      await db.withTransactionAsync(async () => {
        for (const data of items) {
          const id = Crypto.randomUUID();
          await db.runAsync(
            `INSERT INTO transactions (id, type, amount, account_id, to_account_id, category_id, note, date, exclude_from_report, wallet_id, created_by, created_at, updated_at) 
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
              id,
              data.type,
              data.amount,
              data.accountId,
              data.toAccountId || null,
              data.categoryId || null,
              data.note,
              data.date,
              data.excludeFromReport ? 1 : 0,
              data.walletId || null,
              data.createdBy || null,
              now,
              now,
            ],
          );

          const nowAt = new Date().toISOString();
          if (data.type === "income") {
            await db.runAsync(
              "UPDATE accounts SET current_balance = current_balance + ?, updated_at = ? WHERE id = ?",
              [data.amount, nowAt, data.accountId],
            );
          } else if (data.type === "expense") {
            await db.runAsync(
              "UPDATE accounts SET current_balance = current_balance - ?, updated_at = ? WHERE id = ?",
              [data.amount, nowAt, data.accountId],
            );
          } else if (data.type === "transfer" && data.toAccountId) {
            await db.runAsync(
              "UPDATE accounts SET current_balance = current_balance - ?, updated_at = ? WHERE id = ?",
              [data.amount, nowAt, data.accountId],
            );
            await db.runAsync(
              "UPDATE accounts SET current_balance = current_balance + ?, updated_at = ? WHERE id = ?",
              [data.amount, nowAt, data.toAccountId],
            );
          }
        }
      });

      const month = items[0].date.substring(0, 7);
      await get().fetchTransactions(month);
      await useAccountStore.getState().fetchAccounts();

      SyncService.sync().catch(console.error);

      AchievementService.updateProgress(
        "count_transactions",
        items.length,
      ).catch(console.error);

      const totalXP = items.reduce(
        (sum, item) => sum + calculateTransactionXP(item.amount),
        0,
      );
      AchievementService.addExperience(totalXP).catch(console.error);

      // Check Daily Spending Limit for unique expense dates
      const expenseDates = Array.from(
        new Set(
          items
            .filter((item) => item.type === "expense")
            .map((item) => item.date.substring(0, 10)),
        ),
      );

      if (expenseDates.length > 0) {
        const { dailySpendingLimit } = useSettingsStore.getState();
        if (dailySpendingLimit > 0) {
          for (const dateStr of expenseDates) {
            const todayResult = await db.getFirstAsync<{ total: number }>(
              "SELECT SUM(amount) as total FROM transactions WHERE is_deleted = 0 AND COALESCE(exclude_from_report, 0) = 0 AND type = 'expense' AND date(date) = date(?)",
              [dateStr],
            );
            const currentTotal = todayResult?.total || 0;
            if (currentTotal > dailySpendingLimit) {
              useToastStore.getState().showToast(
                i18n.t("settings.daily_limit_exceeded", {
                  limit: formatCurrency(dailySpendingLimit),
                }),
                "info",
              );
              break;
            }
          }
        }
      }

      updateWidgets().catch(console.error);
    } catch (error) {
      console.error("Failed to add transactions batch:", error);
      throw error;
    }
  },

  updateTransaction: async (id, data) => {
    try {
      const db = await getDb();
      const oldTransaction = await db.getFirstAsync<any>(
        "SELECT * FROM transactions WHERE id = ?",
        [id],
      );
      if (!oldTransaction) throw new Error("Transaction not found");

      const now = new Date().toISOString();

      await db.withTransactionAsync(async () => {
        // 1. Revert OLD balance
        const nowAt = new Date().toISOString();
        if (oldTransaction.type === "income") {
          await db.runAsync(
            "UPDATE accounts SET current_balance = current_balance - ?, updated_at = ? WHERE id = ?",
            [oldTransaction.amount, nowAt, oldTransaction.account_id],
          );
        } else if (oldTransaction.type === "expense") {
          await db.runAsync(
            "UPDATE accounts SET current_balance = current_balance + ?, updated_at = ? WHERE id = ?",
            [oldTransaction.amount, nowAt, oldTransaction.account_id],
          );
        } else if (
          oldTransaction.type === "transfer" &&
          oldTransaction.to_account_id
        ) {
          await db.runAsync(
            "UPDATE accounts SET current_balance = current_balance + ?, updated_at = ? WHERE id = ?",
            [oldTransaction.amount, nowAt, oldTransaction.account_id],
          );
          await db.runAsync(
            "UPDATE accounts SET current_balance = current_balance - ?, updated_at = ? WHERE id = ?",
            [oldTransaction.amount, nowAt, oldTransaction.to_account_id],
          );
        }

        // 2. Update transaction record
        await db.runAsync(
          `UPDATE transactions SET type = ?, amount = ?, account_id = ?, to_account_id = ?, category_id = ?, note = ?, date = ?, exclude_from_report = ?, updated_at = ?
           WHERE id = ?`,
          [
            data.type,
            data.amount,
            data.accountId,
            data.toAccountId || null,
            data.categoryId || null,
            data.note,
            data.date,
            data.excludeFromReport ? 1 : 0,
            now,
            id,
          ],
        );

        // 3. Apply NEW balance
        if (data.type === "income") {
          await db.runAsync(
            "UPDATE accounts SET current_balance = current_balance + ?, updated_at = ? WHERE id = ?",
            [data.amount, nowAt, data.accountId],
          );
        } else if (data.type === "expense") {
          await db.runAsync(
            "UPDATE accounts SET current_balance = current_balance - ?, updated_at = ? WHERE id = ?",
            [data.amount, nowAt, data.accountId],
          );
        } else if (data.type === "transfer" && data.toAccountId) {
          await db.runAsync(
            "UPDATE accounts SET current_balance = current_balance - ?, updated_at = ? WHERE id = ?",
            [data.amount, nowAt, data.accountId],
          );
          await db.runAsync(
            "UPDATE accounts SET current_balance = current_balance + ?, updated_at = ? WHERE id = ?",
            [data.amount, nowAt, data.toAccountId],
          );
        }
      });

      const month = data.date.substring(0, 7);
      await get().fetchTransactions(month);
      await useAccountStore.getState().fetchAccounts();

      // Check Daily Spending Limit on update
      if (data.type === "expense") {
        const { dailySpendingLimit } = useSettingsStore.getState();
        if (dailySpendingLimit > 0) {
          const today = data.date;
          const todayResult = await db.getFirstAsync<{ total: number }>(
            "SELECT SUM(amount) as total FROM transactions WHERE is_deleted = 0 AND COALESCE(exclude_from_report, 0) = 0 AND type = 'expense' AND date(date) = date(?)",
            [today],
          );
          const currentTotal = todayResult?.total || 0;
          if (currentTotal > dailySpendingLimit) {
            useToastStore.getState().showToast(
              i18n.t("settings.daily_limit_exceeded", {
                limit: formatCurrency(dailySpendingLimit),
              }),
              "info",
            );
          }
        }
      }

      SyncService.sync().catch(console.error);
      updateWidgets().catch(console.error);
    } catch (error) {
      console.error("Failed to update transaction:", error);
      throw error;
    }
  },

  deleteTransaction: async (id) => {
    try {
      const db = await getDb();

      // Get transaction details first to revert balance
      const transaction = await db.getFirstAsync<any>(
        "SELECT * FROM transactions WHERE id = ?",
        [id],
      );
      if (!transaction) return;

      await db.withTransactionAsync(async () => {
        // 1. Soft Delete transaction
        await db.runAsync(
          "UPDATE transactions SET is_deleted = 1, updated_at = ? WHERE id = ?",
          [new Date().toISOString(), id],
        );

        // 2. Revert balance
        const nowAt = new Date().toISOString();
        if (transaction.type === "income") {
          await db.runAsync(
            "UPDATE accounts SET current_balance = current_balance - ?, updated_at = ? WHERE id = ?",
            [transaction.amount, nowAt, transaction.account_id],
          );
        } else if (transaction.type === "expense") {
          await db.runAsync(
            "UPDATE accounts SET current_balance = current_balance + ?, updated_at = ? WHERE id = ?",
            [transaction.amount, nowAt, transaction.account_id],
          );
        } else if (
          transaction.type === "transfer" &&
          transaction.to_account_id
        ) {
          await db.runAsync(
            "UPDATE accounts SET current_balance = current_balance + ?, updated_at = ? WHERE id = ?",
            [transaction.amount, nowAt, transaction.account_id],
          );
          await db.runAsync(
            "UPDATE accounts SET current_balance = current_balance - ?, updated_at = ? WHERE id = ?",
            [transaction.amount, nowAt, transaction.to_account_id],
          );
        }
      });

      const month = transaction.date.substring(0, 7);
      await get().fetchTransactions(month);
      await useAccountStore.getState().fetchAccounts();

      // Trigger background sync
      SyncService.sync().catch(console.error);
      updateWidgets().catch(console.error);
    } catch (error) {
      console.error("Failed to delete transaction:", error);
      throw error;
    }
  },

  fetchTransactionById: async (id) => {
    try {
      const db = await getDb();
      const row = await db.getFirstAsync<any>(
        "SELECT * FROM transactions WHERE id = ?",
        [id],
      );
      if (!row) return null;

      return {
        id: row.id,
        type: row.type as TransactionType,
        amount: row.amount,
        accountId: row.account_id,
        toAccountId: row.to_account_id,
        categoryId: row.category_id,
        note: row.note,
        date: row.date,
        excludeFromReport: row.exclude_from_report === 1,
        walletId: row.wallet_id || row.walletId,
        createdBy: row.created_by || row.createdBy,
        createdAt: row.created_at,
        updatedAt: row.updated_at,
      };
    } catch (error) {
      console.error("Failed to fetch transaction by id:", error);
      return null;
    }
  },

  getMonthlyStats: async (month) => {
    try {
      const db = await getDb();
      const result = await db.getAllAsync<any>(
        "SELECT type, SUM(amount) as total FROM transactions WHERE is_deleted = 0 AND COALESCE(exclude_from_report, 0) = 0 AND strftime('%Y-%m', date) = ? GROUP BY type",
        [month],
      );

      const stats = { income: 0, expense: 0 };
      result.forEach((row: any) => {
        if (row.type === "income") stats.income = row.total;
        if (row.type === "expense") stats.expense = row.total;
      });
      return stats;
    } catch (error) {
      console.error("Failed to get monthly stats:", error);
      return { income: 0, expense: 0 };
    }
  },
}));

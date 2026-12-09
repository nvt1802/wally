import { getDb } from "@/db/client";
import { Account, AccountType } from "@/types";
import * as Crypto from "expo-crypto";
import { create } from "zustand";
import { AchievementService } from "../services/AchievementService";
import { SyncService } from "../services/SyncService";
import { useToastStore } from "./useToastStore";

interface AccountState {
  accounts: Account[];
  isLoading: boolean;
  fetchAccounts: () => Promise<void>;
  addAccount: (
    account: Omit<Account, "id" | "createdAt" | "updatedAt" | "currentBalance">,
  ) => Promise<void>;
  updateAccount: (id: string, updates: Partial<Account>) => Promise<void>;
  deleteAccount: (id: string) => Promise<void>;
  settleSavingsAccount: (id: string, totalAmount: number) => Promise<void>;
  getAccountById: (id: string) => Account | undefined;
  checkMaturity: () => Promise<void>;
}

export const useAccountStore = create<AccountState>((set, get) => ({
  accounts: [],
  isLoading: false,

  fetchAccounts: async () => {
    set({ isLoading: true });
    try {
      const db = await getDb();
      const accounts = await db.getAllAsync<any>(
        "SELECT * FROM accounts WHERE is_deleted = 0 ORDER BY created_at DESC",
      );

      const mappedAccounts: Account[] = accounts.map((acc) => {
        // Hỗ trợ cả snake_case và camelCase
        const initial_balance =
          acc.initial_balance !== undefined
            ? acc.initial_balance
            : acc.initialBalance;
        const current_balance =
          acc.current_balance !== undefined
            ? acc.current_balance
            : acc.currentBalance;

        // Fallback
        const finalInitialBalance =
          initial_balance !== undefined && initial_balance !== null
            ? initial_balance
            : 0;
        const finalCurrentBalance =
          current_balance !== undefined && current_balance !== null
            ? current_balance
            : finalInitialBalance;

        return {
          id: acc.id,
          name: acc.name,
          type: acc.type as AccountType,
          initialBalance: finalInitialBalance,
          currentBalance: finalCurrentBalance,
          currency: acc.currency || "VND",
          color: acc.color || "#5B7FFF",
          icon: acc.icon || "Wallet",
          interestRate:
            acc.interest_rate !== undefined
              ? acc.interest_rate
              : acc.interestRate,
          term: acc.term !== undefined ? acc.term : acc.term,
          startDate: acc.start_date || acc.startDate,
          sourceAccountId: acc.source_account_id || acc.sourceAccountId,
          receivingAccountId:
            acc.receiving_account_id || acc.receivingAccountId,
          bankName: acc.bank_name || acc.bankName,
          assetQuantity:
            acc.asset_quantity !== undefined
              ? acc.asset_quantity
              : acc.assetQuantity,
          assetPurchasePrice:
            acc.asset_purchase_price !== undefined
              ? acc.asset_purchase_price
              : acc.assetPurchasePrice,
          assetUnit: acc.asset_unit || acc.assetUnit,
          assetType: acc.asset_type || acc.assetType,
          assetPurchaseDate: acc.asset_purchase_date || acc.assetPurchaseDate,
          walletId: acc.wallet_id || acc.walletId,
          ownerId: acc.owner_id || acc.ownerId,
          createdAt: acc.created_at || acc.createdAt,
          updatedAt: acc.updated_at || acc.updatedAt,
        };
      });

      set({ accounts: mappedAccounts });
    } catch (error) {
      console.error("Failed to fetch accounts:", error);
    } finally {
      set({ isLoading: false });
    }
  },

  addAccount: async (accountData: any) => {
    try {
      const db = await getDb();
      const id = Crypto.randomUUID();
      const now = new Date().toISOString();

      await db.withTransactionAsync(async () => {
        // 1. Insert account
        await db.runAsync(
          `INSERT INTO accounts (id, name, type, initial_balance, current_balance, currency, color, icon, 
           interest_rate, term, start_date, source_account_id, receiving_account_id, bank_name, 
           asset_quantity, asset_purchase_price, asset_unit, asset_type, asset_purchase_date,
           wallet_id, owner_id,
           created_at, updated_at) 
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            id,
            accountData.name,
            accountData.type,
            accountData.initialBalance,
            accountData.initialBalance,
            accountData.currency || "VND",
            accountData.color || "#5B7FFF",
            accountData.icon || "Wallet",
            accountData.interestRate || null,
            accountData.term || null,
            accountData.startDate || now,
            accountData.sourceAccountId || null,
            accountData.receivingAccountId || null,
            accountData.bankName || null,
            accountData.assetQuantity || null,
            accountData.assetPurchasePrice || null,
            accountData.assetUnit || null,
            accountData.assetType || null,
            accountData.assetPurchaseDate || null,
            accountData.walletId || null,
            accountData.ownerId || null,
            now,
            now,
          ],
        );

        // 2. Nếu là tài khoản tiết kiệm/tích lũy và có nguồn tiền, tạo giao dịch chuyển tiền
        if (
          (accountData.type === "savings" ||
            accountData.type === "investment") &&
          accountData.sourceAccountId &&
          accountData.initialBalance > 0
        ) {
          await db.runAsync(
            "UPDATE accounts SET current_balance = current_balance - ?, updated_at = ? WHERE id = ?",
            [accountData.initialBalance, now, accountData.sourceAccountId],
          );

          const transId = Crypto.randomUUID();
          const note =
            accountData.type === "savings"
              ? `Gửi tiết kiệm: ${accountData.name}`
              : `Mua tích lũy: ${accountData.name} (${accountData.assetQuantity} ${accountData.assetUnit})`;

          await db.runAsync(
            `INSERT INTO transactions (id, type, amount, account_id, to_account_id, note, date, created_at, updated_at) 
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
              transId,
              "transfer",
              accountData.initialBalance,
              accountData.sourceAccountId,
              id,
              note,
              accountData.startDate || now,
              now,
              now,
            ],
          );
        }
      });

      await get().fetchAccounts();
      SyncService.sync().catch(console.error);

      // Reward XP for adding account
      AchievementService.addExperience(30).catch(console.error);
    } catch (error) {
      console.error("Failed to add account:", error);
      throw error;
    }
  },

  updateAccount: async (id: string, updates: Partial<Account>) => {
    try {
      const db = await getDb();
      const now = new Date().toISOString();

      const existing = await db.getFirstAsync<{
        initial_balance: number;
        current_balance: number;
      }>(
        "SELECT initial_balance, current_balance FROM accounts WHERE id = ?",
        [id],
      );

      const fields: string[] = [];
      const values: any[] = [];

      Object.entries(updates).forEach(([key, value]) => {
        if (
          key === "id" ||
          key === "createdAt" ||
          key === "updatedAt" ||
          key === "currentBalance"
        )
          return;

        const dbKey = key.replace(
          /[A-Z]/g,
          (letter) => `_${letter.toLowerCase()}`,
        );
        fields.push(`${dbKey} = ?`);
        values.push(value === undefined ? null : value);

        // Chỉ điều chỉnh current_balance theo phần chênh lệch của initial_balance
        // để không làm mất lịch sử chi tiêu / thu nhập / chuyển tiền tạo sổ tiết kiệm
        if (dbKey === "initial_balance" && existing) {
          const newInitial = Number(value) || 0;
          const oldInitial = Number(existing.initial_balance) || 0;
          const oldCurrent = Number(existing.current_balance) || 0;
          const delta = newInitial - oldInitial;
          if (delta !== 0) {
            fields.push("current_balance = ?");
            values.push(oldCurrent + delta);
          }
        }
      });

      if (fields.length === 0) return;

      await db.runAsync(
        `UPDATE accounts SET ${fields.join(", ")}, updated_at = ? WHERE id = ?`,
        [...values, now, id],
      );

      await get().fetchAccounts();
      SyncService.sync().catch(console.error);
    } catch (error) {
      console.error("Failed to update account:", error);
      throw error;
    }
  },

  settleSavingsAccount: async (id: string, totalAmount: number) => {
    try {
      const db = await getDb();
      const account = get().accounts.find((a) => a.id === id);
      if (!account) throw new Error("Tài khoản không tồn tại");

      const targetAccountId =
        account.receivingAccountId || account.sourceAccountId;
      if (!targetAccountId) {
        throw new Error("Không xác định được tài khoản nhận tiền");
      }

      const now = new Date().toISOString();
      const transId = Crypto.randomUUID();

      await db.withTransactionAsync(async () => {
        // 1. Cộng tiền vào tài khoản nhận
        await db.runAsync(
          "UPDATE accounts SET current_balance = current_balance + ? WHERE id = ?",
          [totalAmount, targetAccountId],
        );

        // 2. Tạo giao dịch tất toán
        await db.runAsync(
          `INSERT INTO transactions (id, type, amount, account_id, to_account_id, note, date, created_at, updated_at) 
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            transId,
            "transfer",
            totalAmount,
            id,
            targetAccountId,
            `Tất toán sổ: ${account.name}`,
            now,
            now,
            now,
          ],
        );

        // 3. Soft Delete sổ tiết kiệm
        await db.runAsync(
          "UPDATE accounts SET is_deleted = 1, updated_at = ? WHERE id = ?",
          [now, id],
        );
      });

      await get().fetchAccounts();
      SyncService.sync().catch(console.error);

      // Reward XP for settling savings
      AchievementService.addExperience(50).catch(console.error);
    } catch (error) {
      console.error("Settle error:", error);
      throw error;
    }
  },

  checkMaturity: async () => {
    const { accounts, settleSavingsAccount } = get();
    const now = new Date();

    const savingsToSettle = accounts.filter((acc) => {
      if (acc.type !== "savings" || !acc.startDate || !acc.term) return false;

      const startDate = new Date(acc.startDate);
      const maturityDate = new Date(startDate);
      maturityDate.setMonth(maturityDate.getMonth() + acc.term);

      return maturityDate <= now;
    });

    if (savingsToSettle.length === 0) return;

    console.log(
      `[Store] Found ${savingsToSettle.length} mature savings accounts. Settling...`,
    );

    for (const acc of savingsToSettle) {
      try {
        // Tính lãi dự kiến: Gốc * (Lãi suất/100) * (Số ngày gửi thực tế / 365)
        const principal = acc.initialBalance;
        const rate = acc.interestRate || 0;
        const term = acc.term || 0;

        const startDate = new Date(acc.startDate || now);
        const maturityDate = new Date(startDate);
        maturityDate.setMonth(maturityDate.getMonth() + term);
        const diffTime = Math.abs(maturityDate.getTime() - startDate.getTime());
        const diffDays = Math.round(diffTime / (1000 * 60 * 60 * 24));

        const interest = principal * (rate / 100) * (diffDays / 365);
        const total = principal + interest;

        await settleSavingsAccount(acc.id, total);
        console.log(`[Store] Automatically settled ${acc.name}: ${total}`);

        // Hiển thị thông báo cho người dùng
        useToastStore
          .getState()
          .showToast(
            `Đã tự động tất toán sổ "${acc.name}" về tài khoản nguồn.`,
            "success",
          );
      } catch (error) {
        console.error(`[Store] Failed to auto-settle ${acc.name}:`, error);
      }
    }
  },

  deleteAccount: async (id: string) => {
    try {
      const db = await getDb();
      const account = get().accounts.find((a) => a.id === id);

      await db.withTransactionAsync(async () => {
        if (
          (account?.type === "savings" || account?.type === "investment") &&
          account.sourceAccountId &&
          account.initialBalance > 0
        ) {
          await db.runAsync(
            "UPDATE accounts SET current_balance = current_balance + ? WHERE id = ?",
            [account.initialBalance, account.sourceAccountId!],
          );
        }

        const now = new Date().toISOString();
        await db.runAsync(
          "UPDATE transactions SET is_deleted = 1, updated_at = ? WHERE account_id = ? OR to_account_id = ?",
          [now, id, id],
        );

        await db.runAsync(
          "UPDATE accounts SET is_deleted = 1, updated_at = ? WHERE id = ?",
          [now, id],
        );
      });

      await get().fetchAccounts();
      SyncService.sync().catch(console.error);
    } catch (error) {
      console.error("Store delete error:", error);
      throw error;
    }
  },

  getAccountById: (id) => {
    return get().accounts.find((a) => a.id === id);
  },
}));

import { getDb } from "@/db/client";
import { Account, AccountType } from "@/types";
import * as Crypto from "expo-crypto";
import { create } from "zustand";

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
}

export const useAccountStore = create<AccountState>((set, get) => ({
  accounts: [],
  isLoading: false,

  fetchAccounts: async () => {
    set({ isLoading: true });
    try {
      const db = await getDb();
      const accounts = await db.getAllAsync<any>(
        "SELECT * FROM accounts ORDER BY created_at DESC",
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
          currency: acc.currency || acc.currency || "VND",
          color: acc.color || acc.color || "#5B7FFF",
          icon: acc.icon || acc.icon || "Wallet",
          interestRate:
            acc.interest_rate !== undefined
              ? acc.interest_rate
              : acc.interestRate,
          term: acc.term !== undefined ? acc.term : acc.term,
          startDate: acc.start_date || acc.startDate,
          sourceAccountId: acc.source_account_id || acc.sourceAccountId,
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
        console.log("[Store] Step 1: Inserting account...", id);
        try {
          await db.runAsync(
            `INSERT INTO accounts (id, name, type, initial_balance, current_balance, currency, color, icon, 
             interest_rate, term, start_date, source_account_id, bank_name, 
             asset_quantity, asset_purchase_price, asset_unit, asset_type, asset_purchase_date,
             created_at, updated_at) 
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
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
              accountData.bankName || null,
              accountData.assetQuantity || null,
              accountData.assetPurchasePrice || null,
              accountData.assetUnit || null,
              accountData.assetType || null,
              accountData.assetPurchaseDate || null,
              now,
              now,
            ],
          );
        } catch (e: any) {
          console.error("[Store] Error in Step 1 (Insert Account):", e.message);
          throw e;
        }

        // 2. Nếu là tài khoản tiết kiệm và có nguồn tiền, tạo giao dịch chuyển tiền
        if (
          accountData.type === "savings" &&
          accountData.sourceAccountId &&
          accountData.initialBalance > 0
        ) {
          console.log(
            "[Store] Step 2: Updating source account balance...",
            accountData.sourceAccountId,
          );
          try {
            await db.runAsync(
              "UPDATE accounts SET current_balance = current_balance - ?, updated_at = ? WHERE id = ?",
              [accountData.initialBalance, now, accountData.sourceAccountId],
            );
          } catch (e: any) {
            console.error(
              "[Store] Error in Step 2 (Update Balance):",
              e.message,
            );
            throw e;
          }

          console.log("[Store] Step 3: Creating transfer transaction...");
          const transId = Crypto.randomUUID();

          const tryInsert = async (cols: string[]) => {
            const placeholders = cols.map(() => "?").join(", ");
            const sql = `INSERT INTO transactions (${cols.map((c) => `"${c}"`).join(", ")}) VALUES (${placeholders})`;
            await db.runAsync(sql, [
              transId,
              "transfer",
              accountData.initialBalance,
              accountData.sourceAccountId || null,
              id,
              `Gửi tiết kiệm: ${accountData.name}`,
              accountData.startDate || now,
              now,
              now,
            ]);
          };

          try {
            // Thử kiểu snake_case trước (chuẩn mới)
            await tryInsert([
              "id",
              "type",
              "amount",
              "account_id",
              "to_account_id",
              "note",
              "date",
              "created_at",
              "updated_at",
            ]);
            console.log("[Store] Step 3 succeeded with snake_case!");
          } catch (e: any) {
            console.log(
              "[Store] Step 3 failed with snake_case, trying camelCase...",
            );
            try {
              // Thử kiểu camelCase (dành cho các bản cũ chưa được migrate sạch)
              await tryInsert([
                "id",
                "type",
                "amount",
                "accountId",
                "toAccountId",
                "note",
                "date",
                "createdAt",
                "updatedAt",
              ]);
              console.log("[Store] Step 3 succeeded with camelCase!");
            } catch (e2: any) {
              console.warn(
                "[Store] Step 3 failed with all methods. Skipping transaction record but proceeding with account creation.",
              );
              // KHÔNG throw lỗi ở đây để transaction chính (tạo account & trừ tiền) vẫn được commit
            }
          }
        }
      });

      await get().fetchAccounts();
    } catch (error) {
      console.error("Failed to add account:", error);
      throw error;
    }
  },

  updateAccount: async (id: string, updates: Partial<Account>) => {
    try {
      const db = await getDb();
      const now = new Date().toISOString();

      const fields: string[] = [];
      const values: any[] = [];

      Object.entries(updates).forEach(([key, value]) => {
        if (
          key === "id" ||
          key === "createdAt" ||
          key === "updatedAt" ||
          key === "currentBalance" ||
          key === "current_balance"
        )
          return;

        const dbKey = key.replace(
          /[A-Z]/g,
          (letter) => `_${letter.toLowerCase()}`,
        );
        fields.push(`${dbKey} = ?`);
        values.push(value === undefined ? null : value);

        // Nếu cập nhật initialBalance, ta cũng cập nhật currentBalance nếu chưa có giao dịch
        // (Để đơn giản, ở đây ta cập nhật luôn currentBalance)
        if (dbKey === "initial_balance") {
          fields.push("current_balance = ?");
          values.push(value === undefined ? null : value);
        }

        console.log(`[Store] Updating field ${dbKey} =`, value);
      });

      if (fields.length === 0) return;

      await db.runAsync(
        `UPDATE accounts SET ${fields.join(", ")}, updated_at = ? WHERE id = ?`,
        [...values, now, id],
      );

      await get().fetchAccounts();
    } catch (error) {
      console.error("Failed to update account:", error);
      throw error;
    }
  },

  settleSavingsAccount: async (id: string, totalAmount: number) => {
    try {
      const db = await getDb();
      const account = get().accounts.find((a) => a.id === id);
      if (!account || !account.sourceAccountId) {
        throw new Error("Tài khoản không hợp lệ hoặc không có tài khoản nguồn");
      }

      const now = new Date().toISOString();
      const transId = Crypto.randomUUID();

      await db.withTransactionAsync(async () => {
        // 1. Cộng tiền vào tài khoản nguồn
        await db.runAsync(
          "UPDATE accounts SET current_balance = current_balance + ? WHERE id = ?",
          [totalAmount, account.sourceAccountId!],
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
            account.sourceAccountId!,
            `Tất toán sổ: ${account.name}`,
            now,
            now,
            now,
          ],
        );

        // 3. Xóa sổ tiết kiệm
        await db.runAsync("DELETE FROM accounts WHERE id = ?", [id]);
      });

      await get().fetchAccounts();
    } catch (error) {
      console.error("Settle error:", error);
      throw error;
    }
  },

  deleteAccount: async (id: string) => {
    try {
      const db = await getDb();
      const account = get().accounts.find((a) => a.id === id);
      console.log("Deleting account:", account?.name);

      await db.withTransactionAsync(async () => {
        // 1. Nếu là tài khoản tiết kiệm và có nguồn tiền, hoàn trả lại số dư ban đầu
        if (
          account?.type === "savings" &&
          account.sourceAccountId &&
          account.initialBalance > 0
        ) {
          console.log(
            "[Store] Refunding initial balance to source account...",
            account.sourceAccountId,
          );
          await db.runAsync(
            "UPDATE accounts SET current_balance = current_balance + ? WHERE id = ?",
            [account.initialBalance, account.sourceAccountId!],
          );
        }

        // 2. Xóa các giao dịch liên quan
        await db.runAsync(
          "DELETE FROM transactions WHERE account_id = ? OR to_account_id = ?",
          [id, id],
        );

        // 3. Xóa tài khoản
        await db.runAsync("DELETE FROM accounts WHERE id = ?", [id]);
      });

      await get().fetchAccounts();
      console.log(
        "Account deleted successfully and balance refunded if applicable",
      );
    } catch (error) {
      console.error("Store delete error:", error);
      throw error;
    }
  },

  getAccountById: (id) => {
    return get().accounts.find((a) => a.id === id);
  },
}));

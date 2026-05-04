import { create } from "zustand";
import { getDb } from "../db/client";
import * as Crypto from "expo-crypto";
import { auth } from "@/lib/firebase";
import { SyncService } from "../services/SyncService";

export interface Debt {
  id: string;
  type: "debt" | "loan";
  contactName: string;
  contactPhone?: string;
  amount: number;
  description?: string;
  dueDate?: string;
  status: "pending" | "paid";
  ownerId: string;
  walletId: string;
  createdAt: string;
  updatedAt: string;
}

interface DebtState {
  debts: Debt[];
  isLoading: boolean;
  fetchDebts: () => Promise<void>;
  addDebt: (
    debt: Omit<
      Debt,
      "id" | "createdAt" | "updatedAt" | "status" | "ownerId" | "walletId"
    >,
  ) => Promise<void>;
  updateDebt: (id: string, updates: Partial<Debt>) => Promise<void>;
  deleteDebt: (id: string) => Promise<void>;
  markAsPaid: (id: string, accountId?: string) => Promise<void>;
}

export const useDebtStore = create<DebtState>((set, get) => ({
  debts: [],
  isLoading: false,

  fetchDebts: async () => {
    set({ isLoading: true });
    try {
      const db = await getDb();
      const uid = auth.currentUser?.uid || "local_user";

      const result = await db.getAllAsync<any>(
        "SELECT * FROM debts WHERE owner_id = ? OR owner_id IS NULL ORDER BY created_at DESC",
        [uid],
      );

      const debts: Debt[] = result.map((row: any) => ({
        id: row.id,
        type: row.type,
        contactName: row.contact_name,
        contactPhone: row.contact_phone,
        amount: row.amount,
        description: row.description,
        dueDate: row.due_date,
        status: row.status,
        ownerId: row.owner_id,
        walletId: row.wallet_id,
        createdAt: row.created_at,
        updatedAt: row.updated_at,
      }));

      set({ debts });
    } catch (error) {
      console.error("Failed to fetch debts:", error);
    } finally {
      set({ isLoading: false });
    }
  },

  addDebt: async (data) => {
    const db = await getDb();
    const id = Crypto.randomUUID();
    const now = new Date().toISOString();
    const uid = auth.currentUser?.uid || "local_user";

    await db.runAsync(
      "INSERT INTO debts (id, type, contact_name, contact_phone, amount, description, due_date, status, owner_id, wallet_id, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
      [
        id,
        data.type,
        data.contactName,
        data.contactPhone || null,
        data.amount,
        data.description || null,
        data.dueDate || null,
        "pending",
        uid,
        uid,
        now,
        now,
      ],
    );

    await get().fetchDebts();
    SyncService.sync().catch(console.error);
  },

  updateDebt: async (id, updates) => {
    const db = await getDb();
    const now = new Date().toISOString();

    const keys = Object.keys(updates);
    if (keys.length === 0) return;

    const sets = keys
      .map((k) => {
        const dbKey = k.replace(/[A-Z]/g, (letter) => `_${letter.toLowerCase()}`);
        return `${dbKey} = ?`;
      })
      .join(", ");
    const values = keys.map((k) => (updates as any)[k]);
    values.push(now, id);

    await db.runAsync(
      `UPDATE debts SET ${sets}, updated_at = ? WHERE id = ?`,
      values,
    );

    await get().fetchDebts();
    SyncService.sync().catch(console.error);
  },

  deleteDebt: async (id) => {
    const db = await getDb();
    await db.runAsync("DELETE FROM debts WHERE id = ?", [id]);
    await get().fetchDebts();
    SyncService.sync().catch(console.error);
  },

  markAsPaid: async (id, accountId) => {
    const db = await getDb();
    const now = new Date().toISOString();
    const uid = auth.currentUser?.uid || "local_user";

    const debt = get().debts.find((d) => d.id === id);
    if (!debt) return;

    await db.withTransactionAsync(async () => {
      // 1. Mark as paid
      await db.runAsync(
        "UPDATE debts SET status = 'paid', updated_at = ? WHERE id = ?",
        [now, id],
      );

      // 2. If accountId provided, create a transaction
      if (accountId) {
        const transType = debt.type === "loan" ? "income" : "expense"; // 'loan' means they owe me, so I receive money (income)
        const note = `${debt.type === "loan" ? "Thu hồi nợ" : "Trả nợ"} từ ${debt.contactName}: ${debt.description || ""}`;

        const transId = Crypto.randomUUID();
        await db.runAsync(
          `INSERT INTO transactions (id, type, amount, account_id, note, date, wallet_id, created_by, created_at, updated_at) 
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            transId,
            transType,
            debt.amount,
            accountId,
            note,
            now.split("T")[0],
            uid,
            uid,
            now,
            now,
          ],
        );

        // 3. Update account balance
        if (transType === "income") {
          await db.runAsync(
            "UPDATE accounts SET current_balance = current_balance + ?, updated_at = ? WHERE id = ?",
            [debt.amount, now, accountId],
          );
        } else {
          await db.runAsync(
            "UPDATE accounts SET current_balance = current_balance - ?, updated_at = ? WHERE id = ?",
            [debt.amount, now, accountId],
          );
        }
      }
    });

    await get().fetchDebts();
    SyncService.sync().catch(console.error);
  },
}));

import { create } from "zustand";
import { getDb } from "../db/client";
import * as Crypto from "expo-crypto";
import { auth } from "@/lib/firebase";
import { SyncService } from "../services/SyncService";

export interface ShoppingItem {
  id: string;
  listId: string;
  name: string;
  estimatedPrice: number;
  quantity: number;
  isBought: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ShoppingList {
  id: string;
  name: string;
  status: "active" | "completed";
  totalEstimatedAmount: number;
  targetWalletId?: string;
  ownerId: string;
  walletId: string;
  createdAt: string;
  updatedAt: string;
  items?: ShoppingItem[];
}

interface ShoppingState {
  lists: ShoppingList[];
  isLoading: boolean;
  fetchLists: () => Promise<void>;
  addList: (name: string, targetWalletId?: string) => Promise<string>;
  updateList: (id: string, updates: Partial<ShoppingList>) => Promise<void>;
  deleteList: (id: string) => Promise<void>;
  addItem: (
    listId: string,
    item: Omit<
      ShoppingItem,
      "id" | "listId" | "createdAt" | "updatedAt" | "isBought"
    >,
  ) => Promise<void>;
  updateItem: (id: string, updates: Partial<ShoppingItem>) => Promise<void>;
  deleteItem: (id: string) => Promise<void>;
  toggleItemBought: (id: string) => Promise<void>;
  completeList: (
    id: string,
    accountId: string,
    categoryId: string,
  ) => Promise<void>;
}

export const useShoppingStore = create<ShoppingState>((set, get) => ({
  lists: [],
  isLoading: false,

  fetchLists: async () => {
    set({ isLoading: true });
    try {
      const db = await getDb();
      const uid = auth.currentUser?.uid || "local_user";

      const listsResult = await db.getAllAsync<any>(
        "SELECT * FROM shopping_lists WHERE owner_id = ? OR owner_id IS NULL ORDER BY created_at DESC",
        [uid],
      );

      const lists: ShoppingList[] = [];
      for (const row of listsResult) {
        const itemsResult = await db.getAllAsync<any>(
          "SELECT * FROM shopping_items WHERE list_id = ?",
          [row.id],
        );

        lists.push({
          id: row.id,
          name: row.name,
          status: row.status,
          totalEstimatedAmount: row.total_estimated_amount,
          targetWalletId: row.target_wallet_id,
          ownerId: row.owner_id,
          walletId: row.wallet_id,
          createdAt: row.created_at,
          updatedAt: row.updated_at,
          items: itemsResult.map((i: any) => ({
            id: i.id,
            listId: i.list_id,
            name: i.name,
            estimatedPrice: i.estimated_price,
            quantity: i.quantity,
            isBought: i.is_bought === 1,
            createdAt: i.created_at,
            updatedAt: i.updated_at,
          })),
        });
      }

      set({ lists });
    } catch (error) {
      console.error("Failed to fetch shopping lists:", error);
    } finally {
      set({ isLoading: false });
    }
  },

  addList: async (name, targetWalletId) => {
    const db = await getDb();
    const id = Crypto.randomUUID();
    const now = new Date().toISOString();
    const uid = auth.currentUser?.uid || "local_user";

    await db.runAsync(
      "INSERT INTO shopping_lists (id, name, status, total_estimated_amount, target_wallet_id, owner_id, wallet_id, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)",
      [id, name, "active", 0, targetWalletId || null, uid, uid, now, now],
    );

    await get().fetchLists();
    SyncService.sync().catch(console.error);
    return id;
  },

  updateList: async (id, updates) => {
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
      `UPDATE shopping_lists SET ${sets}, updated_at = ? WHERE id = ?`,
      values,
    );

    await get().fetchLists();
    SyncService.sync().catch(console.error);
  },

  deleteList: async (id) => {
    const db = await getDb();
    await db.withTransactionAsync(async () => {
      await db.runAsync("DELETE FROM shopping_items WHERE list_id = ?", [id]);
      await db.runAsync("DELETE FROM shopping_lists WHERE id = ?", [id]);
    });
    await get().fetchLists();
    SyncService.sync().catch(console.error);
  },

  addItem: async (listId, item) => {
    const db = await getDb();
    const id = Crypto.randomUUID();
    const now = new Date().toISOString();

    await db.withTransactionAsync(async () => {
      await db.runAsync(
        "INSERT INTO shopping_items (id, list_id, name, estimated_price, quantity, is_bought, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
        [id, listId, item.name, item.estimatedPrice, item.quantity, 0, now, now],
      );

      // Update total estimated amount in list
      await db.runAsync(
        "UPDATE shopping_lists SET total_estimated_amount = (SELECT SUM(estimated_price * quantity) FROM shopping_items WHERE list_id = ?), updated_at = ? WHERE id = ?",
        [listId, now, listId],
      );
    });

    await get().fetchLists();
    SyncService.sync().catch(console.error);
  },

  updateItem: async (id, updates) => {
    const db = await getDb();
    const now = new Date().toISOString();

    const item = await db.getFirstAsync<any>(
      "SELECT list_id FROM shopping_items WHERE id = ?",
      [id],
    );
    if (!item) return;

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

    await db.withTransactionAsync(async () => {
      await db.runAsync(
        `UPDATE shopping_items SET ${sets}, updated_at = ? WHERE id = ?`,
        values,
      );

      // Update total estimated amount in list
      await db.runAsync(
        "UPDATE shopping_lists SET total_estimated_amount = (SELECT SUM(estimated_price * quantity) FROM shopping_items WHERE list_id = ?), updated_at = ? WHERE id = ?",
        [item.list_id, now, item.list_id],
      );
    });

    await get().fetchLists();
    SyncService.sync().catch(console.error);
  },

  deleteItem: async (id) => {
    const db = await getDb();
    const now = new Date().toISOString();
    const item = await db.getFirstAsync<any>(
      "SELECT list_id FROM shopping_items WHERE id = ?",
      [id],
    );
    if (!item) return;

    await db.withTransactionAsync(async () => {
      await db.runAsync("DELETE FROM shopping_items WHERE id = ?", [id]);

      // Update total estimated amount in list
      await db.runAsync(
        "UPDATE shopping_lists SET total_estimated_amount = COALESCE((SELECT SUM(estimated_price * quantity) FROM shopping_items WHERE list_id = ?), 0), updated_at = ? WHERE id = ?",
        [item.list_id, now, item.list_id],
      );
    });

    await get().fetchLists();
    SyncService.sync().catch(console.error);
  },

  toggleItemBought: async (id) => {
    const db = await getDb();
    const now = new Date().toISOString();
    await db.runAsync(
      "UPDATE shopping_items SET is_bought = 1 - is_bought, updated_at = ? WHERE id = ?",
      [now, id],
    );
    await get().fetchLists();
    SyncService.sync().catch(console.error);
  },

  completeList: async (id, accountId, categoryId) => {
    const db = await getDb();
    const now = new Date().toISOString();
    const uid = auth.currentUser?.uid || "local_user";

    const list = get().lists.find((l) => l.id === id);
    if (!list) return;

    const items = list.items || [];
    const boughtItems = items.filter((i) => i.isBought);
    const totalAmount = boughtItems.reduce(
      (sum, i) => sum + i.estimatedPrice * i.quantity,
      0,
    );
    const note =
      `Mua sắm từ danh sách: ${list.name}\n` +
      boughtItems.map((i) => `- ${i.name} (x${i.quantity})`).join("\n");

    await db.withTransactionAsync(async () => {
      // 1. Create transaction
      const transId = Crypto.randomUUID();
      await db.runAsync(
        `INSERT INTO transactions (id, type, amount, account_id, category_id, note, date, wallet_id, created_by, created_at, updated_at) 
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          transId,
          "expense",
          totalAmount,
          accountId,
          categoryId,
          note,
          now.split("T")[0],
          uid,
          uid,
          now,
          now,
        ],
      );

      // 2. Update account balance
      await db.runAsync(
        "UPDATE accounts SET current_balance = current_balance - ?, updated_at = ? WHERE id = ?",
        [totalAmount, now, accountId],
      );

      // 3. Mark list as completed
      await db.runAsync(
        "UPDATE shopping_lists SET status = 'completed', updated_at = ? WHERE id = ?",
        [now, id],
      );
    });

    await get().fetchLists();
    SyncService.sync().catch(console.error);
  },
}));

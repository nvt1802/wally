import { create } from 'zustand';
import { Transaction, TransactionType } from '../types';
import { getDb } from '../db/client';
import * as Crypto from 'expo-crypto';
import { useAccountStore } from './useAccountStore';
import { SyncService } from '../services/SyncService';

interface TransactionState {
  transactions: Transaction[];
  isLoading: boolean;
  fetchTransactions: (month?: string) => Promise<void>;
  addTransaction: (transaction: Omit<Transaction, 'id' | 'createdAt' | 'updatedAt'>) => Promise<void>;
  deleteTransaction: (id: string) => Promise<void>;
}

export const useTransactionStore = create<TransactionState>((set, get) => ({
  transactions: [],
  isLoading: false,

  fetchTransactions: async (month) => {
    set({ isLoading: true });
    try {
      const db = await getDb();
      let query = 'SELECT * FROM transactions WHERE is_deleted = 0';
      let params: any[] = [];
      
      if (month) {
        query += " AND strftime('%Y-%m', date) = ?";
        params.push(month);
      }
      
      query += ' ORDER BY date DESC, created_at DESC';
      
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
        createdAt: row.created_at,
        updatedAt: row.updated_at,
      }));

      set({ transactions: formatted });
    } catch (error) {
      console.error('Failed to fetch transactions:', error);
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
          `INSERT INTO transactions (id, type, amount, account_id, to_account_id, category_id, note, date, created_at, updated_at) 
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [id, data.type, data.amount, data.accountId, data.toAccountId || null, data.categoryId || null, data.note, data.date, now, now]
        );

        // 2. Update account balance
        if (data.type === 'income') {
          await db.runAsync('UPDATE accounts SET current_balance = current_balance + ? WHERE id = ?', [data.amount, data.accountId]);
        } else if (data.type === 'expense') {
          await db.runAsync('UPDATE accounts SET current_balance = current_balance - ? WHERE id = ?', [data.amount, data.accountId]);
        } else if (data.type === 'transfer' && data.toAccountId) {
          await db.runAsync('UPDATE accounts SET current_balance = current_balance - ? WHERE id = ?', [data.amount, data.accountId]);
          await db.runAsync('UPDATE accounts SET current_balance = current_balance + ? WHERE id = ?', [data.amount, data.toAccountId]);
        }
      });
      
      await get().fetchTransactions();
      await useAccountStore.getState().fetchAccounts();
      
      // Trigger background sync
      SyncService.sync().catch(console.error);
    } catch (error) {
      console.error('Failed to add transaction:', error);
      throw error;
    }
  },

  deleteTransaction: async (id) => {
    try {
      const db = await getDb();
      
      // Get transaction details first to revert balance
      const transaction = await db.getFirstAsync<any>('SELECT * FROM transactions WHERE id = ?', [id]);
      if (!transaction) return;

      await db.withTransactionAsync(async () => {
        // 1. Soft Delete transaction
        await db.runAsync('UPDATE transactions SET is_deleted = 1, updated_at = ? WHERE id = ?', [new Date().toISOString(), id]);

        // 2. Revert balance
        if (transaction.type === 'income') {
          await db.runAsync('UPDATE accounts SET current_balance = current_balance - ? WHERE id = ?', [transaction.amount, transaction.account_id]);
        } else if (transaction.type === 'expense') {
          await db.runAsync('UPDATE accounts SET current_balance = current_balance + ? WHERE id = ?', [transaction.amount, transaction.account_id]);
        } else if (transaction.type === 'transfer' && transaction.to_account_id) {
          await db.runAsync('UPDATE accounts SET current_balance = current_balance + ? WHERE id = ?', [transaction.amount, transaction.account_id]);
          await db.runAsync('UPDATE accounts SET current_balance = current_balance - ? WHERE id = ?', [transaction.amount, transaction.to_account_id]);
        }
      });

      await get().fetchTransactions();
      await useAccountStore.getState().fetchAccounts();
      
      // Trigger background sync
      SyncService.sync().catch(console.error);
    } catch (error) {
      console.error('Failed to delete transaction:', error);
      throw error;
    }
  },
}));

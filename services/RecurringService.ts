import {
  addDays,
  addMonths,
  addWeeks,
  addYears,
  format,
  isBefore,
  parseISO,
} from "date-fns";
import * as Crypto from "expo-crypto";
import { getDb } from "../db/client";
import { useRecurringStore } from "../store/useRecurringStore";
import { useTransactionStore } from "../store/useTransactionStore";
import { RecurringFrequency, RecurringTransaction } from "../types";

export class RecurringService {
  /**
   * Quét và xử lý các giao dịch định kỳ đến hạn
   */
  static async checkAndProcess() {
    try {
      const db = await getDb();
      const today = new Date();
      const todayStr = format(today, "yyyy-MM-dd");

      // 1. Lấy danh sách giao dịch định kỳ đang hoạt động và đến hạn
      // next_date <= todayStr
      const dueRecurring = await db.getAllAsync<any>(
        "SELECT * FROM recurring_transactions WHERE is_active = 1 AND is_deleted = 0 AND next_date <= ?",
        [todayStr],
      );

      if (dueRecurring.length === 0) return;

      console.log(
        `Processing ${dueRecurring.length} due recurring transactions...`,
      );

      for (const row of dueRecurring) {
        const recurring: RecurringTransaction = {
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
        };

        await this.processSingleRecurring(recurring);
      }

      // 2. Làm mới dữ liệu trong store
      await useTransactionStore.getState().fetchTransactions();
      await useRecurringStore.getState().fetchRecurring();
    } catch (error) {
      console.error("Failed to process recurring transactions:", error);
    }
  }

  /**
   * Xử lý một giao dịch định kỳ duy nhất
   */
  private static async processSingleRecurring(recurring: RecurringTransaction) {
    const db = await getDb();
    const today = new Date();
    const todayStr = format(today, "yyyy-MM-dd");

    let currentNextDate = parseISO(recurring.nextDate);
    const now = new Date().toISOString();

    // Lặp qua tất cả các kỳ hạn đã qua mà chưa được xử lý
    while (
      isBefore(currentNextDate, today) ||
      format(currentNextDate, "yyyy-MM-dd") === todayStr
    ) {
      const transactionId = Crypto.randomUUID();
      const transactionDate = format(currentNextDate, "yyyy-MM-dd");

      await db.withTransactionAsync(async () => {
        // 1. Tạo giao dịch thực tế
        await db.runAsync(
          `INSERT INTO transactions (id, type, amount, account_id, to_account_id, category_id, note, date, created_at, updated_at) 
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            transactionId,
            recurring.type,
            recurring.amount,
            recurring.accountId,
            recurring.toAccountId || null,
            recurring.categoryId || null,
            recurring.note,
            transactionDate,
            now,
            now,
          ],
        );

        // 2. Cập nhật số dư tài khoản
        if (recurring.type === "income") {
          await db.runAsync(
            "UPDATE accounts SET current_balance = current_balance + ? WHERE id = ?",
            [recurring.amount, recurring.accountId],
          );
        } else if (recurring.type === "expense") {
          await db.runAsync(
            "UPDATE accounts SET current_balance = current_balance - ? WHERE id = ?",
            [recurring.amount, recurring.accountId],
          );
        } else if (recurring.type === "transfer" && recurring.toAccountId) {
          await db.runAsync(
            "UPDATE accounts SET current_balance = current_balance - ? WHERE id = ?",
            [recurring.amount, recurring.accountId],
          );
          await db.runAsync(
            "UPDATE accounts SET current_balance = current_balance + ? WHERE id = ?",
            [recurring.amount, recurring.toAccountId],
          );
        }

        // 3. Tính toán ngày kế tiếp
        currentNextDate = this.calculateNextDate(
          currentNextDate,
          recurring.frequency,
        );

        // 4. Cập nhật next_date trong bảng recurring_transactions
        await db.runAsync(
          "UPDATE recurring_transactions SET next_date = ?, updated_at = ? WHERE id = ?",
          [format(currentNextDate, "yyyy-MM-dd"), now, recurring.id],
        );
      });
    }
  }

  /**
   * Tính toán ngày lặp lại tiếp theo dựa trên tần suất
   */
  private static calculateNextDate(
    date: Date,
    frequency: RecurringFrequency,
  ): Date {
    switch (frequency) {
      case "daily":
        return addDays(date, 1);
      case "weekly":
        return addWeeks(date, 1);
      case "monthly":
        return addMonths(date, 1);
      case "yearly":
        return addYears(date, 1);
      default:
        return addMonths(date, 1);
    }
  }
}

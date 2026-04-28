import * as DocumentPicker from "expo-document-picker";
import * as FileSystem from "expo-file-system/legacy";
import { cacheDirectory, documentDirectory } from "expo-file-system/legacy";
import * as Sharing from "expo-sharing";
import { getDb } from "../db/client";

export const DataService = {
  /**
   * Export all transactions to a CSV file
   */
  async exportTransactionsToCSV() {
    try {
      const db = await getDb();
      if (!db) throw new Error("Cơ sở dữ liệu chưa sẵn sàng");

      const results = await db.getAllAsync(`
        SELECT 
          t.date,
          t.type,
          t.amount,
          c.name as category,
          a.name as account,
          t.note
        FROM transactions t
        LEFT JOIN categories c ON t.category_id = c.id
        LEFT JOIN accounts a ON t.account_id = a.id
        WHERE t.is_deleted = 0
        ORDER BY t.date DESC
      `);

      if (!results || results.length === 0) {
        throw new Error("Không có dữ liệu để xuất");
      }

      // Create CSV header
      let csvContent = "\uFEFFNgày,Loại,Số tiền,Danh mục,Tài khoản,Ghi chú\n";

      // Add rows
      results.forEach((row: any) => {
        const typeLabel =
          row.type === "income"
            ? "Thu nhập"
            : row.type === "expense"
              ? "Chi tiêu"
              : "Chuyển khoản";
        const sanitizedNote = (row.note || "")
          .replace(/,/g, " ")
          .replace(/\n/g, " ");
        csvContent += `${row.date},${typeLabel},${row.amount},${row.category || ""},${row.account || ""},${sanitizedNote}\n`;
      });

      const cacheDir = cacheDirectory;
      if (!cacheDir) throw new Error("Không thể truy cập thư mục đệm");

      // Write to temp file
      const fileName = `Wally_Export_${new Date().toISOString().split("T")[0]}.csv`;
      const fileUri = `${cacheDir}${fileName}`;

      await FileSystem.writeAsStringAsync(fileUri, csvContent, {
        encoding: FileSystem.EncodingType.UTF8,
      });

      // Share file
      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(fileUri, {
          mimeType: "text/csv",
          dialogTitle: "Xuất dữ liệu Wally",
          UTI: "public.comma-separated-values-text",
        });
      } else {
        throw new Error("Tính năng chia sẻ không khả dụng trên thiết bị này");
      }
    } catch (error) {
      console.error("Export Error:", error);
      throw error;
    }
  },

  /**
   * Create a local backup of the SQLite database
   */
  async backupDatabase() {
    try {
      const dbName = "wally.db";
      const docDir = documentDirectory;
      if (!docDir) throw new Error("Không thể truy cập thư mục tài liệu");

      const dbUri = `${docDir}SQLite/${dbName}`;

      // Check if DB exists
      const info = await FileSystem.getInfoAsync(dbUri);
      if (!info.exists) {
        throw new Error("Không tìm thấy tệp cơ sở dữ liệu");
      }

      const cacheDir = cacheDirectory;
      if (!cacheDir) throw new Error("Không thể truy cập thư mục đệm");

      const backupName = `Wally_Backup_${new Date().getTime()}.db`;
      const backupUri = `${cacheDir}${backupName}`;

      await FileSystem.copyAsync({
        from: dbUri,
        to: backupUri,
      });

      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(backupUri, {
          dialogTitle: "Sao lưu dữ liệu Wally",
        });
      }
    } catch (error) {
      console.error("Backup Error:", error);
      throw error;
    }
  },

  /**
   * Restore database from a file
   */
  async restoreDatabase() {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: "*/*",
        copyToCacheDirectory: true,
      });

      if (result.canceled) return false;

      const pickedFile = result.assets[0];

      // Basic validation: check extension
      if (!pickedFile.name.toLowerCase().endsWith(".db")) {
        throw new Error("Vui lòng chọn đúng tệp sao lưu (.db)");
      }

      const docDir = documentDirectory;
      if (!docDir) throw new Error("Không thể truy cập thư mục tài liệu");

      const dbName = "wally.db";
      const dbUri = `${docDir}SQLite/${dbName}`;

      // Ensure SQLite directory exists
      const dbDir = `${docDir}SQLite`;
      const dirInfo = await FileSystem.getInfoAsync(dbDir);
      if (!dirInfo.exists) {
        await FileSystem.makeDirectoryAsync(dbDir, { intermediates: true });
      }

      // Close current DB before replacing if possible (though copyAsync usually works)
      // Note: Re-opening the app is recommended after this
      await FileSystem.copyAsync({
        from: pickedFile.uri,
        to: dbUri,
      });

      return true;
    } catch (error) {
      console.error("Restore Error:", error);
      throw error;
    }
  },
};

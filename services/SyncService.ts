import { getDb } from "@/db/client";
import { auth, db } from "@/lib/firebase";
import AsyncStorage from "@react-native-async-storage/async-storage";
import i18next from "i18next";
import { useToastStore } from "@/store/useToastStore";
import {
  collection,
  doc,
  getDocs,
  query,
  where,
  writeBatch,
} from "firebase/firestore";
import { WalletService } from "./WalletService";
import { DeviceService } from "./DeviceService";

const SYNC_KEY = "@last_sync_time";

export class SyncService {
  static async sync() {
    const user = auth.currentUser;
    if (!user) return; // User must be logged in to sync

    try {
      console.log("Starting sync process...");
      const lastSyncTime =
        (await AsyncStorage.getItem(SYNC_KEY)) || "1970-01-01T00:00:00.000Z";
      const currentSyncTime = new Date().toISOString();
      
      // Register this device
      await DeviceService.registerCurrentDevice();

      // 1. PUSH local changes to Firestore
      await this.pushChanges(user.uid);

      // 2. PULL remote changes from Firestore (Personal & Shared)
      await this.pullChanges(user.uid, lastSyncTime);

      const sharedWallets = await WalletService.getAccessibleWallets();
      for (const walletId of sharedWallets) {
        await this.pullChanges(walletId, lastSyncTime);
      }

      // 3. Update last sync time
      await AsyncStorage.setItem(SYNC_KEY, currentSyncTime);
      console.log("Sync completed successfully");
      
      // Hiển thị toast thông báo
      useToastStore.getState().showToast(i18next.t("settings.success_sync"), "success");
    } catch (error) {
      console.error("Sync failed:", error);
    }
  }

  private static async pushChanges(uid: string) {
    const localDb = await getDb();
    const batch = writeBatch(db);
    let hasChanges = false;

    const tables = ["categories", "accounts", "transactions", "budgets", "achievements", "user_progress"];

    for (const table of tables) {
      // Get records that were updated after they were last synced, or never synced
      const records = await localDb.getAllAsync<any>(
        `SELECT * FROM ${table} WHERE synced_at IS NULL OR updated_at > synced_at`,
      );

      for (const record of records) {
        const docRef = doc(db, `users/${uid}/${table}`, record.id);
        const { synced_at, ...dataToSync } = record;

        // Ensure owner_id and wallet_id are set
        if (!dataToSync.owner_id) dataToSync.owner_id = uid;
        if (!dataToSync.wallet_id) dataToSync.wallet_id = uid;
        if (table === "transactions" && !dataToSync.created_by)
          dataToSync.created_by = uid;

        batch.set(docRef, dataToSync, { merge: true });
        hasChanges = true;

        // Mark as synced locally
        await localDb.runAsync(
          `UPDATE ${table} SET synced_at = ? WHERE id = ?`,
          [new Date().toISOString(), record.id],
        );
      }
    }

    if (hasChanges) {
      await batch.commit();
      console.log("Pushed local changes to cloud");
    }
  }

  private static async pullChanges(uid: string, lastSyncTime: string) {
    const localDb = await getDb();
    const tables = ["categories", "accounts", "transactions", "budgets", "achievements", "user_progress"];
    let hasChanges = false;

    for (const table of tables) {
      // 1. Get valid columns for this table from SQLite
      const tableInfo = await localDb.getAllAsync<any>(`PRAGMA table_info(${table})`);
      const validColumns = new Set(tableInfo.map((info) => info.name));

      const q = query(
        collection(db, `users/${uid}/${table}`),
        where("updated_at", ">", lastSyncTime),
      );

      const querySnapshot = await getDocs(q);

      for (const docSnapshot of querySnapshot.docs) {
        const data = docSnapshot.data();
        hasChanges = true;

        // 2. Filter keys to only include those that exist in the local DB
        const keys = Object.keys(data).filter((key) => validColumns.has(key));
        const values = keys.map((key) => data[key]);

        // Add synced_at for local record
        if (validColumns.has("synced_at")) {
          keys.push("synced_at");
          values.push(new Date().toISOString());
        }

        const placeholders = keys.map(() => "?").join(", ");
        const columns = keys.join(", ");

        const sql = `INSERT OR REPLACE INTO ${table} (${columns}) VALUES (${placeholders})`;
        await localDb.runAsync(sql, values);
      }
    }

    if (hasChanges) {
      console.log("Pulled remote changes to local");
    }
  }
}

import { getDb } from "@/db/client";
import { auth, db } from "@/lib/firebase";
import i18n from "@/lib/i18n";
import { useToastStore } from "@/store/useToastStore";
import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  collection,
  doc,
  getDocs,
  query,
  where,
  writeBatch,
  deleteDoc,
} from "firebase/firestore";
import { DeviceService } from "./DeviceService";
import { WalletService } from "./WalletService";

const SYNC_KEY = "@last_sync_time";

export class SyncService {
  /**
   * Main sync function
   * @param showToast Whether to show a success toast after sync (default: false)
   */
  static async sync(showToast: boolean = false) {
    const user = auth.currentUser;
    if (!user) return;

    try {
      console.log("Starting sync process...");
      const currentSyncTime = new Date().toISOString();

      // Register this device
      try {
        await DeviceService.registerCurrentDevice();
      } catch (e) {
        console.warn("Device registration failed:", e);
      }

      // 1. Sync personal data
      const personalSyncKey = `${SYNC_KEY}_${user.uid}`;
      const lastPersonalSync = (await AsyncStorage.getItem(personalSyncKey)) || "1970-01-01T00:00:00.000Z";
      
      console.log(`Syncing personal data since ${lastPersonalSync}`);
      await this.pullChanges(user.uid, lastPersonalSync);
      await this.pushChanges(user.uid);
      await AsyncStorage.setItem(personalSyncKey, currentSyncTime);

      // 2. Sync shared wallets
      try {
        const sharedWallets = await WalletService.getAccessibleWallets();
        for (const walletId of sharedWallets) {
          try {
            const sharedSyncKey = `${SYNC_KEY}_${walletId}`;
            const lastSharedSync = (await AsyncStorage.getItem(sharedSyncKey)) || "1970-01-01T00:00:00.000Z";
            
            console.log(`Syncing shared wallet ${walletId} since ${lastSharedSync}`);
            await this.pullChanges(walletId, lastSharedSync);
            await AsyncStorage.setItem(sharedSyncKey, currentSyncTime);
          } catch (error: any) {
            console.warn(`Failed to sync shared wallet ${walletId}:`, error);
            if (error.code === "permission-denied" || error.message?.includes("permissions")) {
              await this.cleanupInaccessibleWallet(walletId);
            }
          }
        }
      } catch (e) {
        console.warn("Failed to fetch shared wallets list:", e);
      }

      console.log("Sync completed");
      
      // Only show toast if explicitly requested (e.g. from a button press)
      if (showToast) {
        useToastStore.getState().showToast(i18n.t("settings.success_sync"), "success");
      }
    } catch (error) {
      console.error("Global sync failed:", error);
    }
  }

  private static async cleanupInaccessibleWallet(walletId: string) {
    try {
      const user = auth.currentUser;
      if (!user) return;
      await deleteDoc(doc(db, `users/${user.uid}/accessible_wallets`, walletId));
      console.log(`Cleaned up inaccessible wallet: ${walletId}`);
      // Also purge local data for this wallet
      await this.purgeWalletData(walletId);
    } catch (error) {
      console.error(`Failed to cleanup wallet ${walletId}:`, error);
    }
  }

  /**
   * Remove all local records belonging to a specific walletId
   */
  static async purgeWalletData(walletId: string) {
    try {
      const localDb = await getDb();
      const tables = ["categories", "accounts", "transactions", "budgets"];
      for (const table of tables) {
        await localDb.runAsync(`DELETE FROM ${table} WHERE wallet_id = ?`, [walletId]);
      }
      console.log(`Purged local data for wallet: ${walletId}`);
    } catch (error) {
      console.error(`Failed to purge local data for wallet ${walletId}:`, error);
    }
  }

  private static async pushChanges(uid: string) {
    const localDb = await getDb();
    const batch = writeBatch(db);
    const tables = ["categories", "accounts", "transactions", "budgets", "achievements", "user_progress", "settings", "shopping_lists", "shopping_items", "debts", "geofences"];
    let hasChanges = false;

    for (const table of tables) {
      const records = await localDb.getAllAsync<any>(
        `SELECT * FROM ${table} WHERE synced_at IS NULL OR updated_at > synced_at`
      );

      for (const record of records) {
        hasChanges = true;
        const id = record.id || record.key; // settings table uses 'key' instead of 'id'
        const remoteRef = doc(db, `users/${uid}/${table}`, id);
        const { synced_at, ...dataToPush } = record;
        
        // Ensure standard fields
        if (!dataToPush.owner_id) dataToPush.owner_id = uid;
        if (!dataToPush.wallet_id) dataToPush.wallet_id = uid;

        await batch.set(remoteRef, dataToPush, { merge: true });

        const idField = table === "settings" ? "key" : "id";
        await localDb.runAsync(
          `UPDATE ${table} SET synced_at = ? WHERE ${idField} = ?`,
          [new Date().toISOString(), id]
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
    const tables = ["categories", "accounts", "transactions", "budgets", "achievements", "user_progress", "settings", "shopping_lists", "shopping_items", "debts"];
    let hasChanges = false;

    for (const table of tables) {
      try {
        const tableInfo = await localDb.getAllAsync<any>(`PRAGMA table_info(${table})`);
        const validColumns = new Set(tableInfo.map((info) => info.name));

        const localCount = await localDb.getFirstAsync<{count: number}>(`SELECT COUNT(*) as count FROM ${table}`);
        const isTableEmpty = !localCount || localCount.count === 0;

        let q;
        const collectionRef = collection(db, `users/${uid}/${table}`);
        
        // Force full pull if table is empty locally or initial sync
        if (lastSyncTime === "1970-01-01T00:00:00.000Z" || isTableEmpty) {
          console.log(`Table ${table} for user ${uid} is empty or new, pulling all records...`);
          q = query(collectionRef);
        } else {
          q = query(collectionRef, where("updated_at", ">", lastSyncTime));
        }

        const querySnapshot = await getDocs(q);
        if (querySnapshot.docs.length > 0) {
          console.log(`Pulled ${querySnapshot.docs.length} records from ${table} for ${uid}`);
        }

        for (const docSnapshot of querySnapshot.docs) {
          const data = docSnapshot.data();
          const id = table === "settings" ? data.key : docSnapshot.id;
          data.id = id;
          if (table === "settings") data.key = id;
          hasChanges = true;

          const keys = Object.keys(data).filter((key) => validColumns.has(key));
          const values = keys.map((key) => data[key]);

          if (validColumns.has("synced_at")) {
            keys.push("synced_at");
            values.push(new Date().toISOString());
          }

          const placeholders = keys.map(() => "?").join(", ");
          const columns = keys.join(", ");

          const sql = `INSERT OR REPLACE INTO ${table} (${columns}) VALUES (${placeholders})`;
          await localDb.runAsync(sql, values);
        }
      } catch (tableError) {
        console.error(`Error pulling ${table} for ${uid}:`, tableError);
      }
    }
  }
}

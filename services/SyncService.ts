import { getDb } from '@/db/client';
import { db, auth } from '@/lib/firebase';
import { collection, doc, getDocs, writeBatch, query, where, setDoc } from 'firebase/firestore';
import AsyncStorage from '@react-native-async-storage/async-storage';

const SYNC_KEY = '@last_sync_time';

export class SyncService {
  static async sync() {
    const user = auth.currentUser;
    if (!user) return; // User must be logged in to sync

    try {
      console.log('Starting sync process...');
      const lastSyncTime = await AsyncStorage.getItem(SYNC_KEY) || '1970-01-01T00:00:00.000Z';
      const currentSyncTime = new Date().toISOString();

      // 1. PUSH local changes to Firestore
      await this.pushChanges(user.uid);

      // 2. PULL remote changes from Firestore
      await this.pullChanges(user.uid, lastSyncTime);

      // 3. Update last sync time
      await AsyncStorage.setItem(SYNC_KEY, currentSyncTime);
      console.log('Sync completed successfully');
    } catch (error) {
      console.error('Sync failed:', error);
    }
  }

  private static async pushChanges(uid: string) {
    const localDb = await getDb();
    const batch = writeBatch(db);
    let hasChanges = false;

    const tables = ['categories', 'accounts', 'transactions', 'budgets'];

    for (const table of tables) {
      // Get records that were updated after they were last synced, or never synced
      const records = await localDb.getAllAsync<any>(
        `SELECT * FROM ${table} WHERE synced_at IS NULL OR updated_at > synced_at`
      );

      for (const record of records) {
        const docRef = doc(db, `users/${uid}/${table}`, record.id);
        const { synced_at, ...dataToSync } = record; // don't push synced_at to cloud
        batch.set(docRef, dataToSync, { merge: true });
        hasChanges = true;

        // Mark as synced locally
        await localDb.runAsync(
          `UPDATE ${table} SET synced_at = ? WHERE id = ?`,
          [new Date().toISOString(), record.id]
        );
      }
    }

    if (hasChanges) {
      await batch.commit();
      console.log('Pushed local changes to cloud');
    }
  }

  private static async pullChanges(uid: string, lastSyncTime: string) {
    const localDb = await getDb();
    const tables = ['categories', 'accounts', 'transactions', 'budgets'];
    let hasChanges = false;

    for (const table of tables) {
      const q = query(
        collection(db, `users/${uid}/${table}`),
        where('updated_at', '>', lastSyncTime)
      );

      const querySnapshot = await getDocs(q);
      
      for (const docSnapshot of querySnapshot.docs) {
        const data = docSnapshot.data();
        hasChanges = true;

        // Insert or replace into SQLite
        // Generate SQL dynamically based on keys
        const keys = Object.keys(data);
        const values = Object.values(data);
        
        // Add synced_at for local record
        keys.push('synced_at');
        values.push(new Date().toISOString());

        const placeholders = keys.map(() => '?').join(', ');
        const columns = keys.join(', ');
        
        const sql = `INSERT OR REPLACE INTO ${table} (${columns}) VALUES (${placeholders})`;
        await localDb.runAsync(sql, values);
      }
    }

    if (hasChanges) {
      console.log('Pulled remote changes to local');
    }
  }
}

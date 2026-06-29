import * as SQLite from "expo-sqlite";
import {
  CREATE_ACCOUNTS_TABLE,
  CREATE_ACHIEVEMENTS_TABLE,
  CREATE_BUDGETS_TABLE,
  CREATE_CATEGORIES_TABLE,
  CREATE_DEBTS_TABLE,
  CREATE_GEOFENCES_TABLE,
  CREATE_GOALS_TABLE,
  CREATE_RECURRING_TRANSACTIONS_TABLE,
  CREATE_SETTINGS_TABLE,
  CREATE_SHOPPING_ITEMS_TABLE,
  CREATE_SHOPPING_LISTS_TABLE,
  CREATE_TRANSACTIONS_TABLE,
  CREATE_USER_PROGRESS_TABLE,
} from "./schema";

const DATABASE_NAME = "wally.db";
let dbPromise: Promise<SQLite.SQLiteDatabase> | null = null;

export const getDb = async () => {
  if (!dbPromise) {
    dbPromise = SQLite.openDatabaseAsync(DATABASE_NAME);
  }
  return await dbPromise;
};

export const initDb = async () => {
  const db = await getDb();

  await db.execAsync(CREATE_CATEGORIES_TABLE);
  await db.execAsync(CREATE_ACCOUNTS_TABLE);
  await db.execAsync(CREATE_TRANSACTIONS_TABLE);
  await db.execAsync(CREATE_BUDGETS_TABLE);
  await db.execAsync(CREATE_SETTINGS_TABLE);
  await db.execAsync(CREATE_GOALS_TABLE);
  await db.execAsync(CREATE_RECURRING_TRANSACTIONS_TABLE);
  await db.execAsync(CREATE_ACHIEVEMENTS_TABLE);
  await db.execAsync(CREATE_USER_PROGRESS_TABLE);
  await db.execAsync(CREATE_GEOFENCES_TABLE);
  await db.execAsync(CREATE_SHOPPING_LISTS_TABLE);
  await db.execAsync(CREATE_SHOPPING_ITEMS_TABLE);
  await db.execAsync(CREATE_DEBTS_TABLE);

  // Cập nhật schema cho các bản nâng cấp
  const migrations = [
    "ALTER TABLE accounts ADD COLUMN interest_rate REAL;",
    "ALTER TABLE accounts ADD COLUMN term INTEGER;",
    "ALTER TABLE accounts ADD COLUMN start_date TEXT;",
    "ALTER TABLE accounts ADD COLUMN source_account_id TEXT;",
    "ALTER TABLE accounts ADD COLUMN bank_name TEXT;",
    "ALTER TABLE accounts ADD COLUMN color TEXT;",
    "ALTER TABLE accounts ADD COLUMN icon TEXT;",
    'ALTER TABLE accounts ADD COLUMN currency TEXT DEFAULT "VND";',
    "ALTER TABLE accounts ADD COLUMN current_balance REAL DEFAULT 0;",
    "ALTER TABLE transactions ADD COLUMN account_id TEXT;",
    "ALTER TABLE transactions ADD COLUMN accountId TEXT;",
    "ALTER TABLE transactions ADD COLUMN to_account_id TEXT;",
    "ALTER TABLE transactions ADD COLUMN toAccountId TEXT;",
    "ALTER TABLE transactions ADD COLUMN category_id TEXT;",
    "ALTER TABLE transactions ADD COLUMN categoryId TEXT;",
    "ALTER TABLE transactions ADD COLUMN note TEXT;",
    "ALTER TABLE transactions ADD COLUMN date TEXT;",
    "ALTER TABLE transactions ADD COLUMN updated_at TEXT;",
    "ALTER TABLE transactions ADD COLUMN updatedAt TEXT;",
    "ALTER TABLE transactions ADD COLUMN type TEXT;",
    "ALTER TABLE transactions ADD COLUMN amount REAL;",
    "ALTER TABLE transactions ADD COLUMN created_at TEXT;",
    "ALTER TABLE transactions ADD COLUMN createdAt TEXT;",
    "ALTER TABLE accounts ADD COLUMN asset_quantity REAL;",
    "ALTER TABLE accounts ADD COLUMN asset_purchase_price REAL;",
    "ALTER TABLE accounts ADD COLUMN asset_unit TEXT;",
    "ALTER TABLE accounts ADD COLUMN asset_type TEXT;",
    "ALTER TABLE accounts ADD COLUMN asset_purchase_date TEXT;",
    "ALTER TABLE accounts ADD COLUMN receiving_account_id TEXT;",

    // Sync Metadata Columns
    "ALTER TABLE categories ADD COLUMN updated_at TEXT;",
    "ALTER TABLE categories ADD COLUMN is_deleted INTEGER DEFAULT 0;",
    "ALTER TABLE categories ADD COLUMN synced_at TEXT;",

    "ALTER TABLE accounts ADD COLUMN is_deleted INTEGER DEFAULT 0;",
    "ALTER TABLE accounts ADD COLUMN synced_at TEXT;",

    "ALTER TABLE transactions ADD COLUMN is_deleted INTEGER DEFAULT 0;",
    "ALTER TABLE transactions ADD COLUMN synced_at TEXT;",

    "ALTER TABLE budgets ADD COLUMN is_deleted INTEGER DEFAULT 0;",
    "ALTER TABLE budgets ADD COLUMN synced_at TEXT;",

    // Shared Wallet Columns
    "ALTER TABLE accounts ADD COLUMN owner_id TEXT;",
    "ALTER TABLE accounts ADD COLUMN wallet_id TEXT;",
    "ALTER TABLE transactions ADD COLUMN wallet_id TEXT;",
    "ALTER TABLE transactions ADD COLUMN created_by TEXT;",
    "ALTER TABLE transactions ADD COLUMN owner_id TEXT;",
    "ALTER TABLE categories ADD COLUMN wallet_id TEXT;",
    "ALTER TABLE categories ADD COLUMN owner_id TEXT;",
    "ALTER TABLE budgets ADD COLUMN wallet_id TEXT;",
    "ALTER TABLE budgets ADD COLUMN owner_id TEXT;",
    "ALTER TABLE goals ADD COLUMN wallet_id TEXT;",
    "ALTER TABLE goals ADD COLUMN owner_id TEXT;",
    "ALTER TABLE recurring_transactions ADD COLUMN wallet_id TEXT;",
    "ALTER TABLE recurring_transactions ADD COLUMN owner_id TEXT;",
    "ALTER TABLE achievements ADD COLUMN title TEXT;",
    "ALTER TABLE achievements ADD COLUMN icon_name TEXT;",
    "ALTER TABLE achievements ADD COLUMN xp_reward INTEGER DEFAULT 0;",
    "ALTER TABLE achievements ADD COLUMN synced_at TEXT;",
    "ALTER TABLE achievements ADD COLUMN owner_id TEXT;",
    "ALTER TABLE user_progress ADD COLUMN synced_at TEXT;",
    "ALTER TABLE user_progress ADD COLUMN owner_id TEXT;",
    "ALTER TABLE achievements ADD COLUMN wallet_id TEXT;",
    "ALTER TABLE user_progress ADD COLUMN wallet_id TEXT;",
    "UPDATE achievements SET title = name WHERE title IS NULL AND name IS NOT NULL;",
    "UPDATE achievements SET icon_name = icon WHERE icon_name IS NULL AND icon IS NOT NULL;",
    "ALTER TABLE user_progress ADD COLUMN unlocked_rewards TEXT DEFAULT '[]';",
    "DROP TABLE IF EXISTS settings_old;",
    "ALTER TABLE settings RENAME TO settings_old;",
    "CREATE TABLE settings (key TEXT, value TEXT, owner_id TEXT, updated_at TEXT, synced_at TEXT, PRIMARY KEY (key, owner_id));",
    "INSERT OR IGNORE INTO settings (key, value) SELECT key, value FROM settings_old;",
    "DROP TABLE settings_old;",
    "ALTER TABLE settings ADD COLUMN updated_at TEXT;",
    "ALTER TABLE settings ADD COLUMN synced_at TEXT;",
    "ALTER TABLE geofences ADD COLUMN is_deleted INTEGER DEFAULT 0;",
    "ALTER TABLE transactions ADD COLUMN exclude_from_report INTEGER DEFAULT 0;",
  ];

  for (const sql of migrations) {
    try {
      await db.runAsync(sql);
      console.log("Migration success:", sql.substring(0, 30));
    } catch (e: any) {
      const message = e.message || String(e);
      if (
        message.includes("duplicate column name") ||
        message.includes("no such column")
      ) {
        // Silent ignore for duplicate columns or missing columns during migration
        continue;
      }
      console.error("Migration failed for:", sql, e);
    }
  }

  console.log("Database initialized and updated");
};

export const clearDb = async () => {
  const db = await getDb();
  const tables = [
    "transactions",
    "accounts",
    "categories",
    "budgets",
    "goals",
    "recurring_transactions",
    "achievements",
    "user_progress",
  ];
  for (const table of tables) {
    await db.execAsync(`DELETE FROM ${table}`);
  }
};

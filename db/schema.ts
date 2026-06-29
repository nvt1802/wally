export const CREATE_CATEGORIES_TABLE = `
CREATE TABLE IF NOT EXISTS categories (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  type TEXT NOT NULL,
  icon TEXT,
  color TEXT,
  is_default INTEGER DEFAULT 0,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  is_deleted INTEGER DEFAULT 0,
  synced_at TEXT,
  owner_id TEXT,
  wallet_id TEXT
);
`;

export const CREATE_ACCOUNTS_TABLE = `
CREATE TABLE IF NOT EXISTS accounts (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  type TEXT NOT NULL,
  initial_balance REAL DEFAULT 0,
  current_balance REAL DEFAULT 0,
  currency TEXT DEFAULT 'VND',
  color TEXT,
  icon TEXT,
  interest_rate REAL,
  term INTEGER,
  start_date TEXT,
  source_account_id TEXT,
  asset_quantity REAL,
  asset_purchase_price REAL,
  asset_unit TEXT,
  asset_type TEXT,
  asset_purchase_date TEXT,
  receiving_account_id TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  is_deleted INTEGER DEFAULT 0,
  synced_at TEXT,
  owner_id TEXT,
  wallet_id TEXT
);
`;

export const CREATE_TRANSACTIONS_TABLE = `
CREATE TABLE IF NOT EXISTS transactions (
  id TEXT PRIMARY KEY,
  type TEXT NOT NULL,
  amount REAL NOT NULL,
  account_id TEXT NOT NULL,
  to_account_id TEXT,
  category_id TEXT,
  note TEXT,
  date TEXT NOT NULL,
  exclude_from_report INTEGER DEFAULT 0,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  is_deleted INTEGER DEFAULT 0,
  synced_at TEXT,
  owner_id TEXT,
  wallet_id TEXT,
  created_by TEXT,
  FOREIGN KEY (account_id) REFERENCES accounts(id),
  FOREIGN KEY (to_account_id) REFERENCES accounts(id),
  FOREIGN KEY (category_id) REFERENCES categories(id)
);
`;

export const CREATE_BUDGETS_TABLE = `
CREATE TABLE IF NOT EXISTS budgets (
  id TEXT PRIMARY KEY,
  month TEXT NOT NULL,
  amount REAL NOT NULL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  is_deleted INTEGER DEFAULT 0,
  synced_at TEXT,
  owner_id TEXT,
  wallet_id TEXT
);
`;

export const CREATE_SETTINGS_TABLE = `
CREATE TABLE IF NOT EXISTS settings (
  key TEXT,
  value TEXT,
  owner_id TEXT,
  updated_at TEXT,
  synced_at TEXT,
  PRIMARY KEY (key, owner_id)
);
`;

export const CREATE_GOALS_TABLE = `
CREATE TABLE IF NOT EXISTS goals (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  target_amount REAL NOT NULL,
  current_amount REAL DEFAULT 0,
  deadline TEXT,
  color TEXT,
  icon TEXT,
  status TEXT DEFAULT 'active',
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  is_deleted INTEGER DEFAULT 0,
  synced_at TEXT,
  owner_id TEXT,
  wallet_id TEXT
);
`;
export const CREATE_RECURRING_TRANSACTIONS_TABLE = `
CREATE TABLE IF NOT EXISTS recurring_transactions (
  id TEXT PRIMARY KEY,
  type TEXT NOT NULL,
  amount REAL NOT NULL,
  account_id TEXT NOT NULL,
  to_account_id TEXT,
  category_id TEXT,
  note TEXT,
  frequency TEXT NOT NULL, -- daily, weekly, monthly, yearly
  start_date TEXT NOT NULL,
  next_date TEXT NOT NULL,
  is_active INTEGER DEFAULT 1,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  is_deleted INTEGER DEFAULT 0,
  synced_at TEXT,
  owner_id TEXT,
  wallet_id TEXT,
  FOREIGN KEY (account_id) REFERENCES accounts(id),
  FOREIGN KEY (to_account_id) REFERENCES accounts(id),
  FOREIGN KEY (category_id) REFERENCES categories(id)
);
`;

export const CREATE_ACHIEVEMENTS_TABLE = `
CREATE TABLE IF NOT EXISTS achievements (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  icon_name TEXT,
  xp_reward INTEGER DEFAULT 0,
  criteria_type TEXT NOT NULL, -- count_transactions, total_spent, saving_streak, etc.
  criteria_value REAL NOT NULL,
  is_unlocked INTEGER DEFAULT 0,
  unlocked_at TEXT,
  progress REAL DEFAULT 0,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  synced_at TEXT,
  owner_id TEXT,
  wallet_id TEXT
);
`;

export const CREATE_USER_PROGRESS_TABLE = `
CREATE TABLE IF NOT EXISTS user_progress (
  id TEXT PRIMARY KEY,
  level INTEGER DEFAULT 1,
  experience INTEGER DEFAULT 0,
  checkin_streak INTEGER DEFAULT 0,
  last_checkin_date TEXT,
  updated_at TEXT NOT NULL,
  synced_at TEXT,
  owner_id TEXT,
  wallet_id TEXT
);
`;

export const CREATE_GEOFENCES_TABLE = `
CREATE TABLE IF NOT EXISTS geofences (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  latitude REAL NOT NULL,
  longitude REAL NOT NULL,
  radius REAL DEFAULT 200,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  owner_id TEXT,
  synced_at TEXT,
  is_deleted INTEGER DEFAULT 0
);
`;

export const CREATE_SHOPPING_LISTS_TABLE = `
CREATE TABLE IF NOT EXISTS shopping_lists (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  status TEXT DEFAULT 'active',
  total_estimated_amount REAL DEFAULT 0,
  target_wallet_id TEXT,
  owner_id TEXT,
  wallet_id TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  synced_at TEXT
);
`;

export const CREATE_SHOPPING_ITEMS_TABLE = `
CREATE TABLE IF NOT EXISTS shopping_items (
  id TEXT PRIMARY KEY,
  list_id TEXT NOT NULL,
  name TEXT NOT NULL,
  estimated_price REAL DEFAULT 0,
  quantity REAL DEFAULT 1,
  is_bought INTEGER DEFAULT 0,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  synced_at TEXT,
  FOREIGN KEY (list_id) REFERENCES shopping_lists(id)
);
`;

export const CREATE_DEBTS_TABLE = `
CREATE TABLE IF NOT EXISTS debts (
  id TEXT PRIMARY KEY,
  type TEXT NOT NULL, -- debt (tôi nợ), loan (họ nợ)
  contact_name TEXT NOT NULL,
  contact_phone TEXT,
  amount REAL NOT NULL,
  description TEXT,
  due_date TEXT,
  status TEXT DEFAULT 'pending', -- pending, paid
  owner_id TEXT,
  wallet_id TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  synced_at TEXT
);
`;

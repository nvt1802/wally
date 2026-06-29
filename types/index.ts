export type TransactionType = "income" | "expense" | "transfer";
export type AccountType =
  | "cash"
  | "bank"
  | "savings"
  | "investment"
  | "asset"
  | "e-wallet";

export interface Account {
  id: string;
  name: string;
  type: AccountType;
  initialBalance: number;
  currentBalance: number;
  currency: string;
  color: string;
  icon: string;
  interestRate?: number;
  term?: number;
  startDate?: string;
  sourceAccountId?: string;
  bankName?: string;
  assetQuantity?: number;
  assetPurchasePrice?: number;
  assetUnit?: string;
  assetType?: string;
  assetPurchaseDate?: string;
  receivingAccountId?: string;
  walletId?: string;
  ownerId?: string;
  createdAt: string;
  updatedAt: string;
}

export type RecurringFrequency = "daily" | "weekly" | "monthly" | "yearly";

export interface RecurringTransaction {
  id: string;
  type: TransactionType;
  amount: number;
  accountId: string;
  toAccountId?: string;
  categoryId?: string;
  note: string;
  frequency: RecurringFrequency;
  startDate: string;
  nextDate: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Category {
  id: string;
  name: string;
  type: "income" | "expense";
  icon: string;
  color: string;
  isDefault: boolean;
  walletId?: string;
  createdAt: string;
}

export interface Transaction {
  id: string;
  type: TransactionType;
  amount: number;
  accountId: string;
  toAccountId?: string; // For transfers
  categoryId?: string; // Optional for transfers
  note: string;
  date: string;
  excludeFromReport?: boolean;
  walletId?: string;
  createdBy?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Budget {
  id: string;
  month: string; // YYYY-MM
  amount: number;
  createdAt: string;
  updatedAt: string;
}

export interface CategoryReportItem {
  categoryId: string;
  categoryName: string;
  totalAmount: number;
  percentage: number;
  color: string;
}

export interface TimeReportItem {
  label: string;
  totalIncome: number;
  totalExpense: number;
}

export interface Goal {
  id: string;
  name: string;
  targetAmount: number;
  currentAmount: number;
  deadline?: string;
  color: string;
  icon: string;
  status: "active" | "completed";
  createdAt: string;
  updatedAt: string;
}

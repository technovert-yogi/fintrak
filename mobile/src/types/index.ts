export interface User {
  id: string;
  email?: string;
  name?: string;
  phone?: string;
  avatarUrl?: string;
  isSetupComplete: boolean;
}

export interface Category {
  id: string;
  name: string;
  icon: string;
  color: string;
  isDefault: boolean;
}

export type TransactionType = 'INCOME' | 'EXPENSE';
export type TransactionSource = 'MANUAL' | 'SMS' | 'AUTO';

export interface Transaction {
  id: string;
  categoryId: string;
  category: Category;
  type: TransactionType;
  amount: number;
  merchant: string;
  note?: string;
  date: string;
  source: TransactionSource;
  createdAt: string;
}

export type NotificationType = 'WARNING' | 'INFO' | 'SUCCESS' | 'ALERT';

export interface Notification {
  id: string;
  type: NotificationType;
  title: string;
  body: string;
  isRead: boolean;
  createdAt: string;
}

export interface Budget {
  id: string;
  categoryId?: string;
  category?: Category;
  amount: number;
  month: string;
}

export interface CategorySummary {
  categoryId: string;
  categoryName: string;
  icon: string;
  color: string;
  spent: number;
  budget: number;
}

export interface TransactionSummary {
  totalIncome: number;
  totalExpenses: number;
  categoryBreakdown: CategorySummary[];
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
}

export interface Account {
  id: string;
  name: string;
  color: string;
  createdAt: string;
}

export interface Category {
  id: string;
  name: string;
  color: string;
  icon: string;
  createdAt: string;
}

export type TransactionType = 'income' | 'expense';

export type RepeatPeriod = 'none' | 'daily' | 'weekly' | 'monthly' | 'annually';

export interface SplitEntry {
  accountId: string;
  amount: number;
}

export interface Transaction {
  id: string;
  type: TransactionType;
  accountId: string;
  categoryId: string;
  amount: number;
  description: string;
  location: string;
  latitude?: number;
  longitude?: number;
  date: string;
  repeatPeriod: RepeatPeriod;
  isSplit: boolean;
  splits: SplitEntry[];
  createdAt: string;
  updatedAt: string;
}

export type FilterPeriod = 'all' | 'weekly' | 'monthly' | 'annually';

export type SortField = 'date' | 'amount';
export type SortDirection = 'asc' | 'desc';

export interface TransactionFilter {
  accountId: string | 'all';
  categoryId: string | 'all';
  period: FilterPeriod;
  searchQuery: string;
  sortField: SortField;
  sortDirection: SortDirection;
}

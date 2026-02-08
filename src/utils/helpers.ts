import {Transaction, FilterPeriod} from '../models/types';

export function generateId(): string {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(amount);
}

export function formatDate(dateString: string): string {
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export function getDateRangeForPeriod(period: FilterPeriod): {start: Date; end: Date} | null {
  if (period === 'all') {
    return null;
  }

  const now = new Date();
  const end = new Date(now);
  end.setHours(23, 59, 59, 999);

  const start = new Date(now);
  start.setHours(0, 0, 0, 0);

  switch (period) {
    case 'weekly':
      start.setDate(start.getDate() - start.getDay());
      break;
    case 'monthly':
      start.setDate(1);
      break;
    case 'annually':
      start.setMonth(0, 1);
      break;
  }

  return {start, end};
}

export function filterTransactions(
  transactions: Transaction[],
  accountId: string,
  categoryId: string,
  period: FilterPeriod,
  searchQuery: string,
): Transaction[] {
  let filtered = [...transactions];

  if (accountId !== 'all') {
    filtered = filtered.filter(
      t =>
        t.accountId === accountId ||
        (t.isSplit && t.splits.some(s => s.accountId === accountId)),
    );
  }

  if (categoryId !== 'all') {
    filtered = filtered.filter(t => t.categoryId === categoryId);
  }

  const dateRange = getDateRangeForPeriod(period);
  if (dateRange) {
    filtered = filtered.filter(t => {
      const txDate = new Date(t.date);
      return txDate >= dateRange.start && txDate <= dateRange.end;
    });
  }

  if (searchQuery.trim()) {
    const query = searchQuery.toLowerCase().trim();
    filtered = filtered.filter(
      t =>
        t.description.toLowerCase().includes(query) ||
        t.amount.toString().includes(query),
    );
  }

  return filtered;
}

export const PRESET_COLORS = [
  '#FF6384', '#36A2EB', '#FFCE56', '#4BC0C0', '#9966FF',
  '#FF9F40', '#C9CBCF', '#7BC225', '#E74C3C', '#3498DB',
  '#2ECC71', '#F39C12', '#9B59B6', '#1ABC9C', '#E67E22',
  '#34495E', '#16A085', '#27AE60', '#2980B9', '#8E44AD',
];

export const CATEGORY_ICONS = [
  'restaurant', 'shopping-cart', 'home', 'directions-car', 'local-hospital',
  'school', 'flight', 'fitness-center', 'movie', 'pets',
  'work', 'account-balance', 'card-giftcard', 'phone', 'computer',
  'local-gas-station', 'local-grocery-store', 'local-cafe', 'child-care',
  'beach-access', 'casino', 'attach-money', 'trending-up', 'savings',
  'receipt', 'payment', 'store', 'build', 'brush', 'music-note',
];

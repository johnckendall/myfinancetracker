import React, {createContext, useContext, useEffect, useState, useCallback} from 'react';
import {Account, Category, Transaction} from '../models/types';
import StorageService from './StorageService';

interface AppContextType {
  accounts: Account[];
  categories: Category[];
  transactions: Transaction[];
  loading: boolean;
  refreshData: () => Promise<void>;
  addAccount: (account: Account) => Promise<void>;
  updateAccount: (account: Account) => Promise<void>;
  deleteAccount: (id: string) => Promise<void>;
  addCategory: (category: Category) => Promise<void>;
  updateCategory: (category: Category) => Promise<void>;
  deleteCategory: (id: string) => Promise<void>;
  addTransaction: (transaction: Transaction) => Promise<void>;
  updateTransaction: (transaction: Transaction) => Promise<void>;
  deleteTransaction: (id: string) => Promise<void>;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{children: React.ReactNode}> = ({children}) => {
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);

  const refreshData = useCallback(async () => {
    setLoading(true);
    const [accs, cats, txns] = await Promise.all([
      StorageService.getAccounts(),
      StorageService.getCategories(),
      StorageService.getTransactions(),
    ]);
    setAccounts(accs);
    setCategories(cats);
    setTransactions(txns);
    setLoading(false);
  }, []);

  useEffect(() => {
    refreshData();
  }, [refreshData]);

  const addAccount = useCallback(async (account: Account) => {
    await StorageService.addAccount(account);
    setAccounts(prev => [...prev, account]);
  }, []);

  const updateAccount = useCallback(async (account: Account) => {
    await StorageService.updateAccount(account);
    setAccounts(prev => prev.map(a => (a.id === account.id ? account : a)));
  }, []);

  const deleteAccount = useCallback(async (id: string) => {
    await StorageService.deleteAccount(id);
    setAccounts(prev => prev.filter(a => a.id !== id));
  }, []);

  const addCategory = useCallback(async (category: Category) => {
    await StorageService.addCategory(category);
    setCategories(prev => [...prev, category]);
  }, []);

  const updateCategory = useCallback(async (category: Category) => {
    await StorageService.updateCategory(category);
    setCategories(prev => prev.map(c => (c.id === category.id ? category : c)));
  }, []);

  const deleteCategory = useCallback(async (id: string) => {
    await StorageService.deleteCategory(id);
    setCategories(prev => prev.filter(c => c.id !== id));
  }, []);

  const addTransaction = useCallback(async (transaction: Transaction) => {
    await StorageService.addTransaction(transaction);
    setTransactions(prev => [...prev, transaction]);
  }, []);

  const updateTransaction = useCallback(async (transaction: Transaction) => {
    await StorageService.updateTransaction(transaction);
    setTransactions(prev => prev.map(t => (t.id === transaction.id ? transaction : t)));
  }, []);

  const deleteTransaction = useCallback(async (id: string) => {
    await StorageService.deleteTransaction(id);
    setTransactions(prev => prev.filter(t => t.id !== id));
  }, []);

  return (
    <AppContext.Provider
      value={{
        accounts,
        categories,
        transactions,
        loading,
        refreshData,
        addAccount,
        updateAccount,
        deleteAccount,
        addCategory,
        updateCategory,
        deleteCategory,
        addTransaction,
        updateTransaction,
        deleteTransaction,
      }}>
      {children}
    </AppContext.Provider>
  );
};

export const useAppContext = (): AppContextType => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useAppContext must be used within an AppProvider');
  }
  return context;
};

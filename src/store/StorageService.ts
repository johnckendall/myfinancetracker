import AsyncStorage from '@react-native-async-storage/async-storage';
import {Account, Category, Transaction} from '../models/types';

const KEYS = {
  ACCOUNTS: '@financetracker_accounts',
  CATEGORIES: '@financetracker_categories',
  TRANSACTIONS: '@financetracker_transactions',
  DROPBOX_TOKEN: '@financetracker_dropbox_token',
};

class StorageService {
  // Accounts
  async getAccounts(): Promise<Account[]> {
    const data = await AsyncStorage.getItem(KEYS.ACCOUNTS);
    return data ? JSON.parse(data) : [];
  }

  async saveAccounts(accounts: Account[]): Promise<void> {
    await AsyncStorage.setItem(KEYS.ACCOUNTS, JSON.stringify(accounts));
  }

  async addAccount(account: Account): Promise<void> {
    const accounts = await this.getAccounts();
    accounts.push(account);
    await this.saveAccounts(accounts);
  }

  async updateAccount(account: Account): Promise<void> {
    const accounts = await this.getAccounts();
    const index = accounts.findIndex(a => a.id === account.id);
    if (index !== -1) {
      accounts[index] = account;
      await this.saveAccounts(accounts);
    }
  }

  async deleteAccount(id: string): Promise<void> {
    const accounts = await this.getAccounts();
    await this.saveAccounts(accounts.filter(a => a.id !== id));
  }

  // Categories
  async getCategories(): Promise<Category[]> {
    const data = await AsyncStorage.getItem(KEYS.CATEGORIES);
    return data ? JSON.parse(data) : [];
  }

  async saveCategories(categories: Category[]): Promise<void> {
    await AsyncStorage.setItem(KEYS.CATEGORIES, JSON.stringify(categories));
  }

  async addCategory(category: Category): Promise<void> {
    const categories = await this.getCategories();
    categories.push(category);
    await this.saveCategories(categories);
  }

  async updateCategory(category: Category): Promise<void> {
    const categories = await this.getCategories();
    const index = categories.findIndex(c => c.id === category.id);
    if (index !== -1) {
      categories[index] = category;
      await this.saveCategories(categories);
    }
  }

  async deleteCategory(id: string): Promise<void> {
    const categories = await this.getCategories();
    await this.saveCategories(categories.filter(c => c.id !== id));
  }

  // Transactions
  async getTransactions(): Promise<Transaction[]> {
    const data = await AsyncStorage.getItem(KEYS.TRANSACTIONS);
    return data ? JSON.parse(data) : [];
  }

  async saveTransactions(transactions: Transaction[]): Promise<void> {
    await AsyncStorage.setItem(KEYS.TRANSACTIONS, JSON.stringify(transactions));
  }

  async addTransaction(transaction: Transaction): Promise<void> {
    const transactions = await this.getTransactions();
    transactions.push(transaction);
    await this.saveTransactions(transactions);
  }

  async updateTransaction(transaction: Transaction): Promise<void> {
    const transactions = await this.getTransactions();
    const index = transactions.findIndex(t => t.id === transaction.id);
    if (index !== -1) {
      transactions[index] = transaction;
      await this.saveTransactions(transactions);
    }
  }

  async deleteTransaction(id: string): Promise<void> {
    const transactions = await this.getTransactions();
    await this.saveTransactions(transactions.filter(t => t.id !== id));
  }

  // Dropbox
  async getDropboxToken(): Promise<string | null> {
    return AsyncStorage.getItem(KEYS.DROPBOX_TOKEN);
  }

  async saveDropboxToken(token: string): Promise<void> {
    await AsyncStorage.setItem(KEYS.DROPBOX_TOKEN, token);
  }

  async clearDropboxToken(): Promise<void> {
    await AsyncStorage.removeItem(KEYS.DROPBOX_TOKEN);
  }

  // Export all data for backup
  async exportAllData(): Promise<string> {
    const accounts = await this.getAccounts();
    const categories = await this.getCategories();
    const transactions = await this.getTransactions();
    return JSON.stringify({accounts, categories, transactions}, null, 2);
  }

  // Import data from backup
  async importAllData(jsonString: string): Promise<void> {
    const data = JSON.parse(jsonString);
    if (data.accounts) {
      await this.saveAccounts(data.accounts);
    }
    if (data.categories) {
      await this.saveCategories(data.categories);
    }
    if (data.transactions) {
      await this.saveTransactions(data.transactions);
    }
  }
}

export default new StorageService();

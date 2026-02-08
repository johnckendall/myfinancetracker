import React, {useState, useMemo, useCallback} from 'react';
import {
  View,
  Text,
  TextInput,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  RefreshControl,
} from 'react-native';
import {useAppContext} from '../store/AppContext';
import {
  FilterPeriod,
  SortField,
  SortDirection,
  Transaction,
} from '../models/types';
import {filterTransactions, formatCurrency, formatDate} from '../utils/helpers';
import {getIconEmoji} from '../components/IconPicker';
import AccountSelector from '../components/AccountSelector';
import FilterBar from '../components/FilterBar';

interface TransactionListScreenProps {
  navigation: any;
}

const TransactionListScreen: React.FC<TransactionListScreenProps> = ({
  navigation,
}) => {
  const {accounts, categories, transactions, refreshData} = useAppContext();

  const [selectedAccountId, setSelectedAccountId] = useState<string>('all');
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>('all');
  const [selectedPeriod, setSelectedPeriod] = useState<FilterPeriod>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortField, setSortField] = useState<SortField>('date');
  const [sortDirection, setSortDirection] = useState<SortDirection>('desc');
  const [refreshing, setRefreshing] = useState(false);
  const [showCategoryFilter, setShowCategoryFilter] = useState(false);

  const filteredTransactions = useMemo(() => {
    const filtered = filterTransactions(
      transactions,
      selectedAccountId,
      selectedCategoryId,
      selectedPeriod,
      searchQuery,
    );

    filtered.sort((a, b) => {
      let comparison = 0;
      if (sortField === 'date') {
        comparison = new Date(a.date).getTime() - new Date(b.date).getTime();
      } else {
        comparison = a.amount - b.amount;
      }
      return sortDirection === 'asc' ? comparison : -comparison;
    });

    return filtered;
  }, [
    transactions,
    selectedAccountId,
    selectedCategoryId,
    selectedPeriod,
    searchQuery,
    sortField,
    sortDirection,
  ]);

  const totalIncome = useMemo(
    () =>
      filteredTransactions
        .filter(t => t.type === 'income')
        .reduce((sum, t) => sum + t.amount, 0),
    [filteredTransactions],
  );

  const totalExpenses = useMemo(
    () =>
      filteredTransactions
        .filter(t => t.type === 'expense')
        .reduce((sum, t) => sum + t.amount, 0),
    [filteredTransactions],
  );

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await refreshData();
    setRefreshing(false);
  }, [refreshData]);

  const toggleSort = useCallback(
    (field: SortField) => {
      if (sortField === field) {
        setSortDirection(prev => (prev === 'asc' ? 'desc' : 'asc'));
      } else {
        setSortField(field);
        setSortDirection('desc');
      }
    },
    [sortField],
  );

  const getCategoryName = useCallback(
    (catId: string) => categories.find(c => c.id === catId)?.name || 'Unknown',
    [categories],
  );

  const getCategoryIcon = useCallback(
    (catId: string) => categories.find(c => c.id === catId)?.icon || 'receipt',
    [categories],
  );

  const getCategoryColor = useCallback(
    (catId: string) => categories.find(c => c.id === catId)?.color || '#999',
    [categories],
  );

  const renderTransaction = useCallback(
    ({item}: {item: Transaction}) => (
      <TouchableOpacity
        style={styles.transactionItem}
        onPress={() =>
          navigation.navigate('AddEditTransaction', {transaction: item})
        }>
        <View style={styles.transactionLeft}>
          <View
            style={[
              styles.iconContainer,
              {backgroundColor: getCategoryColor(item.categoryId) + '20'},
            ]}>
            <Text style={styles.iconEmoji}>
              {getIconEmoji(getCategoryIcon(item.categoryId))}
            </Text>
          </View>
          <View style={styles.transactionDetails}>
            <Text style={styles.transactionCategory}>
              {getCategoryName(item.categoryId)}
            </Text>
            <Text style={styles.transactionDescription} numberOfLines={1}>
              {item.description}
            </Text>
            <Text style={styles.transactionDate}>{formatDate(item.date)}</Text>
          </View>
        </View>
        <Text
          style={[
            styles.transactionAmount,
            item.type === 'income' ? styles.incomeAmount : styles.expenseAmount,
          ]}>
          {item.type === 'income' ? '+' : '-'}
          {formatCurrency(item.amount)}
        </Text>
      </TouchableOpacity>
    ),
    [navigation, getCategoryName, getCategoryIcon, getCategoryColor],
  );

  return (
    <View style={styles.container}>
      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <TextInput
          style={styles.searchInput}
          placeholder="Search by description or amount..."
          placeholderTextColor="#999"
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
      </View>

      {/* Account Filter */}
      <AccountSelector
        accounts={accounts}
        selectedAccountId={selectedAccountId}
        onSelectAccount={setSelectedAccountId}
      />

      {/* Category Filter */}
      <TouchableOpacity
        style={styles.categoryFilterBtn}
        onPress={() => setShowCategoryFilter(!showCategoryFilter)}>
        <Text style={styles.categoryFilterText}>
          Category:{' '}
          {selectedCategoryId === 'all'
            ? 'All'
            : getCategoryName(selectedCategoryId)}
        </Text>
        <Text style={styles.arrow}>{showCategoryFilter ? '▲' : '▼'}</Text>
      </TouchableOpacity>
      {showCategoryFilter && (
        <View style={styles.categoryList}>
          <TouchableOpacity
            style={[
              styles.categoryItem,
              selectedCategoryId === 'all' && styles.categoryItemActive,
            ]}
            onPress={() => {
              setSelectedCategoryId('all');
              setShowCategoryFilter(false);
            }}>
            <Text style={styles.categoryItemText}>All Categories</Text>
          </TouchableOpacity>
          {categories.map(cat => (
            <TouchableOpacity
              key={cat.id}
              style={[
                styles.categoryItem,
                selectedCategoryId === cat.id && styles.categoryItemActive,
              ]}
              onPress={() => {
                setSelectedCategoryId(cat.id);
                setShowCategoryFilter(false);
              }}>
              <View style={[styles.catDot, {backgroundColor: cat.color}]} />
              <Text style={styles.categoryItemText}>{cat.name}</Text>
            </TouchableOpacity>
          ))}
        </View>
      )}

      {/* Period Filter */}
      <FilterBar
        periods={['all', 'weekly', 'monthly', 'annually']}
        selectedPeriod={selectedPeriod}
        onSelectPeriod={setSelectedPeriod}
      />

      {/* Sort Buttons */}
      <View style={styles.sortRow}>
        <Text style={styles.sortLabel}>Sort:</Text>
        <TouchableOpacity
          style={[styles.sortBtn, sortField === 'date' && styles.sortBtnActive]}
          onPress={() => toggleSort('date')}>
          <Text
            style={[
              styles.sortBtnText,
              sortField === 'date' && styles.sortBtnTextActive,
            ]}>
            Date {sortField === 'date' ? (sortDirection === 'asc' ? '↑' : '↓') : ''}
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.sortBtn, sortField === 'amount' && styles.sortBtnActive]}
          onPress={() => toggleSort('amount')}>
          <Text
            style={[
              styles.sortBtnText,
              sortField === 'amount' && styles.sortBtnTextActive,
            ]}>
            Amount{' '}
            {sortField === 'amount' ? (sortDirection === 'asc' ? '↑' : '↓') : ''}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Summary Bar */}
      <View style={styles.summaryBar}>
        <View style={styles.summaryItem}>
          <Text style={styles.summaryLabel}>Income</Text>
          <Text style={[styles.summaryValue, styles.incomeAmount]}>
            {formatCurrency(totalIncome)}
          </Text>
        </View>
        <View style={styles.summaryDivider} />
        <View style={styles.summaryItem}>
          <Text style={styles.summaryLabel}>Expenses</Text>
          <Text style={[styles.summaryValue, styles.expenseAmount]}>
            {formatCurrency(totalExpenses)}
          </Text>
        </View>
        <View style={styles.summaryDivider} />
        <View style={styles.summaryItem}>
          <Text style={styles.summaryLabel}>Net</Text>
          <Text
            style={[
              styles.summaryValue,
              totalIncome - totalExpenses >= 0
                ? styles.incomeAmount
                : styles.expenseAmount,
            ]}>
            {formatCurrency(totalIncome - totalExpenses)}
          </Text>
        </View>
      </View>

      {/* Transaction List */}
      <FlatList
        data={filteredTransactions}
        keyExtractor={item => item.id}
        renderItem={renderTransaction}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyIcon}>📊</Text>
            <Text style={styles.emptyText}>No transactions found</Text>
            <Text style={styles.emptySubtext}>
              Tap the + button to add your first transaction
            </Text>
          </View>
        }
      />

      {/* Add Button */}
      <TouchableOpacity
        style={styles.addButton}
        onPress={() => navigation.navigate('AddEditTransaction')}>
        <Text style={styles.addButtonText}>+</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  searchContainer: {
    padding: 12,
    paddingBottom: 0,
  },
  searchInput: {
    height: 42,
    borderWidth: 1,
    borderColor: '#DDD',
    borderRadius: 10,
    paddingHorizontal: 14,
    fontSize: 15,
    backgroundColor: '#FFF',
    color: '#333',
  },
  categoryFilterBtn: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginHorizontal: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    backgroundColor: '#FFF',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#DDD',
  },
  categoryFilterText: {
    fontSize: 14,
    color: '#333',
    fontWeight: '500',
  },
  arrow: {
    fontSize: 12,
    color: '#999',
  },
  categoryList: {
    marginHorizontal: 12,
    backgroundColor: '#FFF',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#DDD',
    maxHeight: 200,
  },
  categoryItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  categoryItemActive: {
    backgroundColor: '#E8F4FD',
  },
  categoryItemText: {
    fontSize: 14,
    color: '#333',
  },
  catDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginRight: 8,
  },
  sortRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingBottom: 8,
    gap: 8,
  },
  sortLabel: {
    fontSize: 14,
    color: '#666',
    fontWeight: '500',
  },
  sortBtn: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    backgroundColor: '#F0F0F0',
  },
  sortBtnActive: {
    backgroundColor: '#007AFF',
  },
  sortBtnText: {
    fontSize: 13,
    color: '#666',
  },
  sortBtnTextActive: {
    color: '#FFF',
    fontWeight: '600',
  },
  summaryBar: {
    flexDirection: 'row',
    marginHorizontal: 12,
    backgroundColor: '#FFF',
    borderRadius: 10,
    padding: 12,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#EEE',
  },
  summaryItem: {
    flex: 1,
    alignItems: 'center',
  },
  summaryDivider: {
    width: 1,
    backgroundColor: '#EEE',
  },
  summaryLabel: {
    fontSize: 12,
    color: '#999',
    marginBottom: 2,
  },
  summaryValue: {
    fontSize: 14,
    fontWeight: '700',
  },
  listContent: {
    paddingHorizontal: 12,
    paddingBottom: 100,
  },
  transactionItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#FFF',
    padding: 14,
    borderRadius: 10,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#EEE',
  },
  transactionLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  iconContainer: {
    width: 42,
    height: 42,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  iconEmoji: {
    fontSize: 20,
  },
  transactionDetails: {
    flex: 1,
  },
  transactionCategory: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
  },
  transactionDescription: {
    fontSize: 13,
    color: '#666',
    marginTop: 2,
  },
  transactionDate: {
    fontSize: 11,
    color: '#999',
    marginTop: 2,
  },
  transactionAmount: {
    fontSize: 15,
    fontWeight: '700',
    marginLeft: 8,
  },
  incomeAmount: {
    color: '#4BC0C0',
  },
  expenseAmount: {
    color: '#FF6384',
  },
  addButton: {
    position: 'absolute',
    right: 20,
    bottom: 30,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#007AFF',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#007AFF',
    shadowOffset: {width: 0, height: 4},
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  addButtonText: {
    fontSize: 28,
    color: '#FFF',
    fontWeight: '400',
    lineHeight: 30,
  },
  emptyContainer: {
    alignItems: 'center',
    paddingTop: 60,
  },
  emptyIcon: {
    fontSize: 48,
    marginBottom: 12,
  },
  emptyText: {
    fontSize: 17,
    fontWeight: '600',
    color: '#333',
  },
  emptySubtext: {
    fontSize: 14,
    color: '#999',
    marginTop: 4,
  },
});

export default TransactionListScreen;

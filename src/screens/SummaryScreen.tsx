import React, {useState, useMemo} from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
} from 'react-native';
import {useAppContext} from '../store/AppContext';
import {FilterPeriod} from '../models/types';
import {filterTransactions, formatCurrency} from '../utils/helpers';
import {getIconEmoji} from '../components/IconPicker';
import AccountSelector from '../components/AccountSelector';
import FilterBar from '../components/FilterBar';

interface SummaryScreenProps {
  navigation: any;
}

interface CategorySummary {
  categoryId: string;
  categoryName: string;
  categoryColor: string;
  categoryIcon: string;
  totalIncome: number;
  totalExpense: number;
  transactionCount: number;
  percentage: number;
}

const SummaryScreen: React.FC<SummaryScreenProps> = ({navigation}) => {
  const {accounts, categories, transactions} = useAppContext();

  const [selectedAccountId, setSelectedAccountId] = useState<string>('all');
  const [selectedPeriod, setSelectedPeriod] = useState<FilterPeriod>('monthly');

  const filteredTransactions = useMemo(
    () =>
      filterTransactions(
        transactions,
        selectedAccountId,
        'all',
        selectedPeriod,
        '',
      ),
    [transactions, selectedAccountId, selectedPeriod],
  );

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

  const categorySummaries = useMemo(() => {
    const map = new Map<string, CategorySummary>();

    filteredTransactions.forEach(t => {
      const cat = categories.find(c => c.id === t.categoryId);
      const existing = map.get(t.categoryId);

      if (existing) {
        if (t.type === 'income') {
          existing.totalIncome += t.amount;
        } else {
          existing.totalExpense += t.amount;
        }
        existing.transactionCount += 1;
      } else {
        map.set(t.categoryId, {
          categoryId: t.categoryId,
          categoryName: cat?.name || 'Unknown',
          categoryColor: cat?.color || '#999',
          categoryIcon: cat?.icon || 'receipt',
          totalIncome: t.type === 'income' ? t.amount : 0,
          totalExpense: t.type === 'expense' ? t.amount : 0,
          transactionCount: 1,
          percentage: 0,
        });
      }
    });

    const summaries = Array.from(map.values());

    // Calculate percentage of expenses
    summaries.forEach(s => {
      if (totalExpenses > 0) {
        s.percentage = (s.totalExpense / totalExpenses) * 100;
      }
    });

    // Sort by expense amount descending
    summaries.sort((a, b) => b.totalExpense - a.totalExpense);

    return summaries;
  }, [filteredTransactions, categories, totalExpenses]);

  const renderCategorySummary = ({item}: {item: CategorySummary}) => (
    <View style={styles.categoryCard}>
      <View style={styles.categoryHeader}>
        <View style={styles.categoryLeft}>
          <View
            style={[
              styles.iconContainer,
              {backgroundColor: item.categoryColor + '20'},
            ]}>
            <Text style={styles.iconEmoji}>
              {getIconEmoji(item.categoryIcon)}
            </Text>
          </View>
          <View>
            <Text style={styles.categoryName}>{item.categoryName}</Text>
            <Text style={styles.transactionCount}>
              {item.transactionCount} transaction
              {item.transactionCount !== 1 ? 's' : ''}
            </Text>
          </View>
        </View>
        <View style={styles.categoryRight}>
          {item.totalIncome > 0 && (
            <Text style={styles.incomeText}>
              +{formatCurrency(item.totalIncome)}
            </Text>
          )}
          {item.totalExpense > 0 && (
            <Text style={styles.expenseText}>
              -{formatCurrency(item.totalExpense)}
            </Text>
          )}
        </View>
      </View>

      {/* Progress Bar for expenses */}
      {item.totalExpense > 0 && (
        <View style={styles.progressBarContainer}>
          <View
            style={[
              styles.progressBar,
              {
                width: `${Math.min(item.percentage, 100)}%`,
                backgroundColor: item.categoryColor,
              },
            ]}
          />
          <Text style={styles.percentageText}>
            {item.percentage.toFixed(1)}%
          </Text>
        </View>
      )}
    </View>
  );

  return (
    <View style={styles.container}>
      {/* Account Filter */}
      <AccountSelector
        accounts={accounts}
        selectedAccountId={selectedAccountId}
        onSelectAccount={setSelectedAccountId}
      />

      {/* Period Filter */}
      <FilterBar
        periods={['weekly', 'monthly', 'annually']}
        selectedPeriod={selectedPeriod}
        onSelectPeriod={setSelectedPeriod}
      />

      {/* Overview Cards */}
      <View style={styles.overviewRow}>
        <View style={[styles.overviewCard, styles.incomeCard]}>
          <Text style={styles.overviewLabel}>Total Income</Text>
          <Text style={[styles.overviewAmount, styles.incomeText]}>
            {formatCurrency(totalIncome)}
          </Text>
        </View>
        <View style={[styles.overviewCard, styles.expenseCard]}>
          <Text style={styles.overviewLabel}>Total Expenses</Text>
          <Text style={[styles.overviewAmount, styles.expenseText]}>
            {formatCurrency(totalExpenses)}
          </Text>
        </View>
      </View>

      <View style={styles.netCard}>
        <Text style={styles.netLabel}>Net Balance</Text>
        <Text
          style={[
            styles.netAmount,
            totalIncome - totalExpenses >= 0
              ? styles.incomeText
              : styles.expenseText,
          ]}>
          {formatCurrency(totalIncome - totalExpenses)}
        </Text>
      </View>

      {/* Category Breakdown */}
      <Text style={styles.sectionTitle}>Breakdown by Category</Text>

      <FlatList
        data={categorySummaries}
        keyExtractor={item => item.categoryId}
        renderItem={renderCategorySummary}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyIcon}>📋</Text>
            <Text style={styles.emptyText}>No transactions in this period</Text>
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
  overviewRow: {
    flexDirection: 'row',
    paddingHorizontal: 12,
    gap: 10,
    marginBottom: 10,
  },
  overviewCard: {
    flex: 1,
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#EEE',
  },
  incomeCard: {
    backgroundColor: '#E8F8F5',
  },
  expenseCard: {
    backgroundColor: '#FDEDEC',
  },
  overviewLabel: {
    fontSize: 12,
    color: '#666',
    marginBottom: 4,
  },
  overviewAmount: {
    fontSize: 18,
    fontWeight: '700',
  },
  netCard: {
    marginHorizontal: 12,
    padding: 14,
    borderRadius: 12,
    backgroundColor: '#FFF',
    borderWidth: 1,
    borderColor: '#EEE',
    marginBottom: 16,
    alignItems: 'center',
  },
  netLabel: {
    fontSize: 12,
    color: '#666',
    marginBottom: 4,
  },
  netAmount: {
    fontSize: 22,
    fontWeight: '800',
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: '#333',
    paddingHorizontal: 12,
    marginBottom: 8,
  },
  listContent: {
    paddingHorizontal: 12,
    paddingBottom: 100,
  },
  categoryCard: {
    backgroundColor: '#FFF',
    borderRadius: 12,
    padding: 14,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#EEE',
  },
  categoryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  categoryLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },
  iconEmoji: {
    fontSize: 20,
  },
  categoryName: {
    fontSize: 15,
    fontWeight: '600',
    color: '#333',
  },
  transactionCount: {
    fontSize: 12,
    color: '#999',
    marginTop: 1,
  },
  categoryRight: {
    alignItems: 'flex-end',
  },
  incomeText: {
    color: '#4BC0C0',
  },
  expenseText: {
    color: '#FF6384',
  },
  progressBarContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 10,
    backgroundColor: '#F0F0F0',
    borderRadius: 6,
    height: 12,
    overflow: 'hidden',
  },
  progressBar: {
    height: '100%',
    borderRadius: 6,
  },
  percentageText: {
    fontSize: 10,
    color: '#666',
    marginLeft: 6,
    fontWeight: '600',
    position: 'absolute',
    right: 4,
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
    paddingTop: 40,
  },
  emptyIcon: {
    fontSize: 48,
    marginBottom: 12,
  },
  emptyText: {
    fontSize: 16,
    color: '#999',
  },
});

export default SummaryScreen;

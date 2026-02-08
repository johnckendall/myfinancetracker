import React, {useState, useCallback, useMemo} from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
  Switch,
  Platform,
  KeyboardAvoidingView,
} from 'react-native';
import DatePicker from 'react-native-date-picker';
import {useAppContext} from '../store/AppContext';
import {
  Transaction,
  TransactionType,
  RepeatPeriod,
  SplitEntry,
} from '../models/types';
import {generateId, formatCurrency} from '../utils/helpers';
import SearchableList from '../components/SearchableList';
import MapLocationPicker from '../components/MapLocationPicker';

interface AddEditTransactionScreenProps {
  navigation: any;
  route: any;
}

const REPEAT_OPTIONS: {label: string; value: RepeatPeriod}[] = [
  {label: 'None', value: 'none'},
  {label: 'Daily', value: 'daily'},
  {label: 'Weekly', value: 'weekly'},
  {label: 'Monthly', value: 'monthly'},
  {label: 'Annually', value: 'annually'},
];

const AddEditTransactionScreen: React.FC<AddEditTransactionScreenProps> = ({
  navigation,
  route,
}) => {
  const existingTransaction: Transaction | undefined = route.params?.transaction;
  const isEditing = !!existingTransaction;

  const {accounts, categories, addTransaction, updateTransaction, deleteTransaction} =
    useAppContext();

  const [type, setType] = useState<TransactionType>(
    existingTransaction?.type || 'expense',
  );
  const [accountId, setAccountId] = useState<string>(
    existingTransaction?.accountId || (accounts.length > 0 ? accounts[0].id : ''),
  );
  const [categoryId, setCategoryId] = useState<string>(
    existingTransaction?.categoryId || (categories.length > 0 ? categories[0].id : ''),
  );
  const [amount, setAmount] = useState<string>(
    existingTransaction?.amount?.toString() || '',
  );
  const [description, setDescription] = useState<string>(
    existingTransaction?.description || '',
  );
  const [location, setLocation] = useState<string>(
    existingTransaction?.location || '',
  );
  const [latitude, setLatitude] = useState<number | undefined>(
    existingTransaction?.latitude,
  );
  const [longitude, setLongitude] = useState<number | undefined>(
    existingTransaction?.longitude,
  );
  const [date, setDate] = useState<Date>(
    existingTransaction ? new Date(existingTransaction.date) : new Date(),
  );
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [repeatPeriod, setRepeatPeriod] = useState<RepeatPeriod>(
    existingTransaction?.repeatPeriod || 'none',
  );
  const [isSplit, setIsSplit] = useState<boolean>(
    existingTransaction?.isSplit || false,
  );
  const [splits, setSplits] = useState<SplitEntry[]>(
    existingTransaction?.splits || [],
  );
  const [showMapPicker, setShowMapPicker] = useState(false);
  const [showAccountList, setShowAccountList] = useState(false);
  const [showCategoryList, setShowCategoryList] = useState(false);

  const selectedAccountName = useMemo(
    () => accounts.find(a => a.id === accountId)?.name || 'Select Account',
    [accounts, accountId],
  );

  const selectedCategoryName = useMemo(
    () => categories.find(c => c.id === categoryId)?.name || 'Select Category',
    [categories, categoryId],
  );

  const handleAddSplit = useCallback(() => {
    const remaining = accounts.filter(
      a => a.id !== accountId && !splits.find(s => s.accountId === a.id),
    );
    if (remaining.length === 0) {
      Alert.alert('No More Accounts', 'All accounts are already included in splits.');
      return;
    }
    setSplits(prev => [...prev, {accountId: remaining[0].id, amount: 0}]);
  }, [accounts, accountId, splits]);

  const handleUpdateSplitAccount = useCallback(
    (index: number, newAccountId: string) => {
      setSplits(prev =>
        prev.map((s, i) => (i === index ? {...s, accountId: newAccountId} : s)),
      );
    },
    [],
  );

  const handleUpdateSplitAmount = useCallback(
    (index: number, newAmount: string) => {
      const parsed = parseFloat(newAmount) || 0;
      setSplits(prev =>
        prev.map((s, i) => (i === index ? {...s, amount: parsed} : s)),
      );
    },
    [],
  );

  const handleRemoveSplit = useCallback((index: number) => {
    setSplits(prev => prev.filter((_, i) => i !== index));
  }, []);

  const handleSave = useCallback(async () => {
    if (!accountId) {
      Alert.alert('Required', 'Please select an account.');
      return;
    }
    if (!categoryId) {
      Alert.alert('Required', 'Please select a category.');
      return;
    }
    const parsedAmount = parseFloat(amount);
    if (!amount || isNaN(parsedAmount) || parsedAmount <= 0) {
      Alert.alert('Required', 'Please enter a valid amount.');
      return;
    }
    if (!description.trim()) {
      Alert.alert('Required', 'Please enter a description.');
      return;
    }

    if (isSplit) {
      const splitTotal = splits.reduce((sum, s) => sum + s.amount, 0);
      if (Math.abs(splitTotal - parsedAmount) > 0.01) {
        Alert.alert(
          'Split Mismatch',
          `Split amounts (${formatCurrency(splitTotal)}) must equal the total (${formatCurrency(parsedAmount)}).`,
        );
        return;
      }
    }

    const now = new Date().toISOString();
    const transaction: Transaction = {
      id: existingTransaction?.id || generateId(),
      type,
      accountId,
      categoryId,
      amount: parsedAmount,
      description: description.trim(),
      location: location.trim(),
      latitude,
      longitude,
      date: date.toISOString(),
      repeatPeriod,
      isSplit,
      splits: isSplit ? splits : [],
      createdAt: existingTransaction?.createdAt || now,
      updatedAt: now,
    };

    if (isEditing) {
      await updateTransaction(transaction);
    } else {
      await addTransaction(transaction);
    }

    navigation.goBack();
  }, [
    accountId, categoryId, amount, description, location, latitude, longitude,
    date, repeatPeriod, isSplit, splits, type, existingTransaction,
    isEditing, addTransaction, updateTransaction, navigation,
  ]);

  const handleDelete = useCallback(() => {
    Alert.alert(
      'Delete Transaction',
      'Are you sure you want to delete this transaction?',
      [
        {text: 'Cancel', style: 'cancel'},
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            if (existingTransaction) {
              await deleteTransaction(existingTransaction.id);
              navigation.goBack();
            }
          },
        },
      ],
    );
  }, [existingTransaction, deleteTransaction, navigation]);

  const handleMapSelect = useCallback(
    (name: string, lat: number, lng: number) => {
      setLocation(name);
      setLatitude(lat);
      setLongitude(lng);
    },
    [],
  );

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView style={styles.container} contentContainerStyle={styles.content}>
        {/* Transaction Type Toggle */}
        <View style={styles.typeToggle}>
          <TouchableOpacity
            style={[styles.typeBtn, type === 'expense' && styles.expenseActive]}
            onPress={() => setType('expense')}>
            <Text
              style={[
                styles.typeBtnText,
                type === 'expense' && styles.typeBtnTextActive,
              ]}>
              Expense
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.typeBtn, type === 'income' && styles.incomeActive]}
            onPress={() => setType('income')}>
            <Text
              style={[
                styles.typeBtnText,
                type === 'income' && styles.typeBtnTextActive,
              ]}>
              Income
            </Text>
          </TouchableOpacity>
        </View>

        {/* Account Selection */}
        <Text style={styles.label}>Account</Text>
        <TouchableOpacity
          style={styles.selector}
          onPress={() => setShowAccountList(!showAccountList)}>
          <Text style={styles.selectorText}>{selectedAccountName}</Text>
          <Text style={styles.arrow}>{showAccountList ? '▲' : '▼'}</Text>
        </TouchableOpacity>
        {showAccountList && (
          <View style={styles.listContainer}>
            <SearchableList
              items={accounts.map(a => ({id: a.id, name: a.name, color: a.color}))}
              selectedId={accountId}
              onSelect={id => {
                setAccountId(id);
                setShowAccountList(false);
              }}
              placeholder="Search accounts..."
            />
          </View>
        )}

        {/* Date */}
        <Text style={styles.label}>Date</Text>
        <TouchableOpacity
          style={styles.selector}
          onPress={() => setShowDatePicker(true)}>
          <Text style={styles.selectorText}>
            {date.toLocaleDateString('en-US', {
              year: 'numeric',
              month: 'long',
              day: 'numeric',
            })}
          </Text>
        </TouchableOpacity>
        <DatePicker
          modal
          open={showDatePicker}
          date={date}
          mode="date"
          onConfirm={d => {
            setShowDatePicker(false);
            setDate(d);
          }}
          onCancel={() => setShowDatePicker(false)}
        />

        {/* Amount */}
        <Text style={styles.label}>Amount</Text>
        <TextInput
          style={styles.input}
          placeholder="0.00"
          placeholderTextColor="#999"
          keyboardType="decimal-pad"
          value={amount}
          onChangeText={setAmount}
        />

        {/* Category Selection */}
        <Text style={styles.label}>Category</Text>
        <TouchableOpacity
          style={styles.selector}
          onPress={() => setShowCategoryList(!showCategoryList)}>
          <Text style={styles.selectorText}>{selectedCategoryName}</Text>
          <Text style={styles.arrow}>{showCategoryList ? '▲' : '▼'}</Text>
        </TouchableOpacity>
        {showCategoryList && (
          <View style={styles.listContainer}>
            <SearchableList
              items={categories.map(c => ({
                id: c.id,
                name: c.name,
                color: c.color,
                icon: c.icon,
              }))}
              selectedId={categoryId}
              onSelect={id => {
                setCategoryId(id);
                setShowCategoryList(false);
              }}
              placeholder="Search categories..."
            />
          </View>
        )}

        {/* Description */}
        <Text style={styles.label}>Description</Text>
        <TextInput
          style={styles.input}
          placeholder="Enter description"
          placeholderTextColor="#999"
          value={description}
          onChangeText={setDescription}
        />

        {/* Location */}
        <Text style={styles.label}>Location</Text>
        <View style={styles.locationRow}>
          <TextInput
            style={[styles.input, styles.locationInput]}
            placeholder="Enter location name"
            placeholderTextColor="#999"
            value={location}
            onChangeText={text => {
              setLocation(text);
              setLatitude(undefined);
              setLongitude(undefined);
            }}
          />
          <TouchableOpacity
            style={styles.mapButton}
            onPress={() => setShowMapPicker(true)}>
            <Text style={styles.mapButtonText}>Map</Text>
          </TouchableOpacity>
        </View>
        {latitude && longitude && (
          <Text style={styles.coordsText}>
            📍 {latitude.toFixed(4)}, {longitude.toFixed(4)}
          </Text>
        )}

        {/* Repeat Period */}
        <Text style={styles.label}>Repeat</Text>
        <View style={styles.repeatRow}>
          {REPEAT_OPTIONS.map(opt => (
            <TouchableOpacity
              key={opt.value}
              style={[
                styles.repeatChip,
                repeatPeriod === opt.value && styles.repeatChipActive,
              ]}
              onPress={() => setRepeatPeriod(opt.value)}>
              <Text
                style={[
                  styles.repeatChipText,
                  repeatPeriod === opt.value && styles.repeatChipTextActive,
                ]}>
                {opt.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Split Transaction */}
        <View style={styles.splitHeader}>
          <Text style={styles.label}>Split Transaction</Text>
          <Switch value={isSplit} onValueChange={setIsSplit} />
        </View>

        {isSplit && (
          <View style={styles.splitsContainer}>
            <Text style={styles.splitInfo}>
              Total: {formatCurrency(parseFloat(amount) || 0)}
            </Text>
            {splits.map((split, index) => (
              <View key={index} style={styles.splitRow}>
                <View style={styles.splitAccountPicker}>
                  <Text style={styles.splitLabel}>
                    {accounts.find(a => a.id === split.accountId)?.name || 'Select'}
                  </Text>
                  <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                    {accounts
                      .filter(a => a.id !== accountId)
                      .map(a => (
                        <TouchableOpacity
                          key={a.id}
                          style={[
                            styles.miniChip,
                            split.accountId === a.id && {
                              backgroundColor: a.color,
                            },
                          ]}
                          onPress={() => handleUpdateSplitAccount(index, a.id)}>
                          <Text
                            style={[
                              styles.miniChipText,
                              split.accountId === a.id && {color: '#FFF'},
                            ]}>
                            {a.name}
                          </Text>
                        </TouchableOpacity>
                      ))}
                  </ScrollView>
                </View>
                <TextInput
                  style={styles.splitAmountInput}
                  placeholder="0.00"
                  placeholderTextColor="#999"
                  keyboardType="decimal-pad"
                  value={split.amount > 0 ? split.amount.toString() : ''}
                  onChangeText={text => handleUpdateSplitAmount(index, text)}
                />
                <TouchableOpacity
                  style={styles.removeSplitBtn}
                  onPress={() => handleRemoveSplit(index)}>
                  <Text style={styles.removeSplitText}>✕</Text>
                </TouchableOpacity>
              </View>
            ))}
            <TouchableOpacity style={styles.addSplitBtn} onPress={handleAddSplit}>
              <Text style={styles.addSplitText}>+ Add Split</Text>
            </TouchableOpacity>
            <Text style={styles.splitTotal}>
              Split Total:{' '}
              {formatCurrency(splits.reduce((sum, s) => sum + s.amount, 0))}
            </Text>
          </View>
        )}

        {/* Save Button */}
        <TouchableOpacity style={styles.saveButton} onPress={handleSave}>
          <Text style={styles.saveButtonText}>
            {isEditing ? 'Update Transaction' : 'Add Transaction'}
          </Text>
        </TouchableOpacity>

        {/* Delete Button (edit mode) */}
        {isEditing && (
          <TouchableOpacity style={styles.deleteButton} onPress={handleDelete}>
            <Text style={styles.deleteButtonText}>Delete Transaction</Text>
          </TouchableOpacity>
        )}

        <View style={styles.bottomSpacer} />
      </ScrollView>

      <MapLocationPicker
        visible={showMapPicker}
        onClose={() => setShowMapPicker(false)}
        onSelectLocation={handleMapSelect}
        initialLatitude={latitude}
        initialLongitude={longitude}
      />
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  content: {
    padding: 16,
  },
  typeToggle: {
    flexDirection: 'row',
    marginBottom: 20,
    borderRadius: 10,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#DDD',
  },
  typeBtn: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
    backgroundColor: '#FFF',
  },
  expenseActive: {
    backgroundColor: '#FF6384',
  },
  incomeActive: {
    backgroundColor: '#4BC0C0',
  },
  typeBtnText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#666',
  },
  typeBtnTextActive: {
    color: '#FFF',
  },
  label: {
    fontSize: 15,
    fontWeight: '600',
    color: '#333',
    marginBottom: 6,
    marginTop: 12,
  },
  input: {
    height: 46,
    borderWidth: 1,
    borderColor: '#DDD',
    borderRadius: 10,
    paddingHorizontal: 14,
    fontSize: 16,
    backgroundColor: '#FFF',
    color: '#333',
  },
  selector: {
    height: 46,
    borderWidth: 1,
    borderColor: '#DDD',
    borderRadius: 10,
    paddingHorizontal: 14,
    backgroundColor: '#FFF',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  selectorText: {
    fontSize: 16,
    color: '#333',
  },
  arrow: {
    fontSize: 12,
    color: '#999',
  },
  listContainer: {
    maxHeight: 250,
    borderWidth: 1,
    borderColor: '#DDD',
    borderRadius: 10,
    marginTop: 4,
    overflow: 'hidden',
    backgroundColor: '#FFF',
  },
  locationRow: {
    flexDirection: 'row',
    gap: 8,
  },
  locationInput: {
    flex: 1,
  },
  mapButton: {
    height: 46,
    paddingHorizontal: 20,
    backgroundColor: '#007AFF',
    borderRadius: 10,
    justifyContent: 'center',
  },
  mapButtonText: {
    color: '#FFF',
    fontSize: 15,
    fontWeight: '600',
  },
  coordsText: {
    fontSize: 12,
    color: '#999',
    marginTop: 4,
  },
  repeatRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  repeatChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#F0F0F0',
    borderWidth: 1,
    borderColor: '#DDD',
  },
  repeatChipActive: {
    backgroundColor: '#007AFF',
    borderColor: '#007AFF',
  },
  repeatChipText: {
    fontSize: 14,
    color: '#666',
  },
  repeatChipTextActive: {
    color: '#FFF',
    fontWeight: '600',
  },
  splitHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 12,
  },
  splitsContainer: {
    backgroundColor: '#FFF',
    borderRadius: 10,
    padding: 12,
    borderWidth: 1,
    borderColor: '#DDD',
    marginTop: 8,
  },
  splitInfo: {
    fontSize: 14,
    color: '#666',
    marginBottom: 8,
  },
  splitRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
    gap: 8,
  },
  splitAccountPicker: {
    flex: 1,
  },
  splitLabel: {
    fontSize: 13,
    color: '#333',
    marginBottom: 4,
    fontWeight: '500',
  },
  miniChip: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    backgroundColor: '#F0F0F0',
    marginRight: 4,
  },
  miniChipText: {
    fontSize: 12,
    color: '#333',
  },
  splitAmountInput: {
    width: 80,
    height: 36,
    borderWidth: 1,
    borderColor: '#DDD',
    borderRadius: 8,
    paddingHorizontal: 8,
    fontSize: 14,
    textAlign: 'right',
    color: '#333',
  },
  removeSplitBtn: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#FF3B30',
    justifyContent: 'center',
    alignItems: 'center',
  },
  removeSplitText: {
    color: '#FFF',
    fontSize: 14,
    fontWeight: 'bold',
  },
  addSplitBtn: {
    paddingVertical: 8,
    alignItems: 'center',
  },
  addSplitText: {
    color: '#007AFF',
    fontSize: 15,
    fontWeight: '600',
  },
  splitTotal: {
    textAlign: 'right',
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginTop: 4,
  },
  saveButton: {
    marginTop: 24,
    backgroundColor: '#007AFF',
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
  },
  saveButtonText: {
    color: '#FFF',
    fontSize: 17,
    fontWeight: '700',
  },
  deleteButton: {
    marginTop: 12,
    backgroundColor: '#FFF',
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#FF3B30',
  },
  deleteButtonText: {
    color: '#FF3B30',
    fontSize: 17,
    fontWeight: '600',
  },
  bottomSpacer: {
    height: 40,
  },
});

export default AddEditTransactionScreen;

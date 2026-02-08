import React, {useState, useCallback} from 'react';
import {
  View,
  Text,
  TextInput,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  Alert,
  Modal,
  Platform,
} from 'react-native';
import {useAppContext} from '../store/AppContext';
import {Account} from '../models/types';
import {generateId, PRESET_COLORS} from '../utils/helpers';
import ColorPicker from '../components/ColorPicker';

const ManageAccountsScreen: React.FC = () => {
  const {accounts, addAccount, updateAccount, deleteAccount} = useAppContext();

  const [modalVisible, setModalVisible] = useState(false);
  const [editingAccount, setEditingAccount] = useState<Account | null>(null);
  const [name, setName] = useState('');
  const [color, setColor] = useState(PRESET_COLORS[0]);

  const openAddModal = useCallback(() => {
    setEditingAccount(null);
    setName('');
    setColor(PRESET_COLORS[0]);
    setModalVisible(true);
  }, []);

  const openEditModal = useCallback((account: Account) => {
    setEditingAccount(account);
    setName(account.name);
    setColor(account.color);
    setModalVisible(true);
  }, []);

  const handleSave = useCallback(async () => {
    if (!name.trim()) {
      Alert.alert('Required', 'Please enter an account name.');
      return;
    }

    if (editingAccount) {
      await updateAccount({
        ...editingAccount,
        name: name.trim(),
        color,
      });
    } else {
      await addAccount({
        id: generateId(),
        name: name.trim(),
        color,
        createdAt: new Date().toISOString(),
      });
    }

    setModalVisible(false);
  }, [name, color, editingAccount, addAccount, updateAccount]);

  const handleDelete = useCallback(
    (account: Account) => {
      Alert.alert(
        'Delete Account',
        `Are you sure you want to delete "${account.name}"? Transactions associated with this account will not be deleted.`,
        [
          {text: 'Cancel', style: 'cancel'},
          {
            text: 'Delete',
            style: 'destructive',
            onPress: () => deleteAccount(account.id),
          },
        ],
      );
    },
    [deleteAccount],
  );

  const renderAccount = ({item}: {item: Account}) => (
    <View style={styles.accountItem}>
      <TouchableOpacity
        style={styles.accountContent}
        onPress={() => openEditModal(item)}>
        <View style={[styles.colorBadge, {backgroundColor: item.color}]} />
        <Text style={styles.accountName}>{item.name}</Text>
      </TouchableOpacity>
      <TouchableOpacity
        style={styles.deleteBtn}
        onPress={() => handleDelete(item)}>
        <Text style={styles.deleteBtnText}>Delete</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <View style={styles.container}>
      <FlatList
        data={accounts}
        keyExtractor={item => item.id}
        renderItem={renderAccount}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>No accounts yet</Text>
            <Text style={styles.emptySubtext}>
              Add accounts like Checking, Savings, etc.
            </Text>
          </View>
        }
      />

      <TouchableOpacity style={styles.addButton} onPress={openAddModal}>
        <Text style={styles.addButtonText}>+ Add Account</Text>
      </TouchableOpacity>

      {/* Add/Edit Modal */}
      <Modal
        visible={modalVisible}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setModalVisible(false)}>
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <TouchableOpacity onPress={() => setModalVisible(false)}>
              <Text style={styles.cancelBtn}>Cancel</Text>
            </TouchableOpacity>
            <Text style={styles.modalTitle}>
              {editingAccount ? 'Edit Account' : 'New Account'}
            </Text>
            <TouchableOpacity onPress={handleSave}>
              <Text style={styles.saveBtn}>Save</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.modalContent}>
            <Text style={styles.label}>Account Name</Text>
            <TextInput
              style={styles.input}
              placeholder="e.g., Checking, Savings, Investment"
              placeholderTextColor="#999"
              value={name}
              onChangeText={setName}
              autoFocus
            />

            <ColorPicker
              title="Color"
              selectedColor={color}
              onSelectColor={setColor}
            />

            {/* Preview */}
            <View style={styles.preview}>
              <Text style={styles.previewLabel}>Preview:</Text>
              <View style={styles.previewItem}>
                <View
                  style={[styles.previewColorBadge, {backgroundColor: color}]}
                />
                <Text style={styles.previewName}>
                  {name || 'Account Name'}
                </Text>
              </View>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  listContent: {
    padding: 12,
    paddingBottom: 80,
  },
  accountItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF',
    borderRadius: 10,
    padding: 14,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#EEE',
  },
  accountContent: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  colorBadge: {
    width: 16,
    height: 16,
    borderRadius: 4,
    marginRight: 12,
  },
  accountName: {
    fontSize: 16,
    fontWeight: '500',
    color: '#333',
  },
  deleteBtn: {
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  deleteBtnText: {
    color: '#FF3B30',
    fontSize: 14,
    fontWeight: '500',
  },
  emptyContainer: {
    alignItems: 'center',
    paddingTop: 60,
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
  addButton: {
    position: 'absolute',
    bottom: 30,
    left: 20,
    right: 20,
    backgroundColor: '#007AFF',
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
  },
  addButtonText: {
    color: '#FFF',
    fontSize: 17,
    fontWeight: '600',
  },
  modalContainer: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#EEE',
    backgroundColor: '#FFF',
    paddingTop: Platform.OS === 'ios' ? 56 : 16,
  },
  modalTitle: {
    fontSize: 17,
    fontWeight: '600',
    color: '#333',
  },
  cancelBtn: {
    fontSize: 16,
    color: '#FF3B30',
  },
  saveBtn: {
    fontSize: 16,
    color: '#007AFF',
    fontWeight: '600',
  },
  modalContent: {
    padding: 16,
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
  preview: {
    marginTop: 24,
    padding: 16,
    backgroundColor: '#FFF',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#EEE',
  },
  previewLabel: {
    fontSize: 13,
    color: '#999',
    marginBottom: 8,
  },
  previewItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  previewColorBadge: {
    width: 20,
    height: 20,
    borderRadius: 6,
    marginRight: 10,
  },
  previewName: {
    fontSize: 17,
    fontWeight: '600',
    color: '#333',
  },
});

export default ManageAccountsScreen;

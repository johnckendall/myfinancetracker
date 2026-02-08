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
  ScrollView,
  Platform,
} from 'react-native';
import {useAppContext} from '../store/AppContext';
import {Category} from '../models/types';
import {generateId, PRESET_COLORS, CATEGORY_ICONS} from '../utils/helpers';
import ColorPicker from '../components/ColorPicker';
import IconPicker, {getIconEmoji} from '../components/IconPicker';

const ManageCategoriesScreen: React.FC = () => {
  const {categories, addCategory, updateCategory, deleteCategory} =
    useAppContext();

  const [modalVisible, setModalVisible] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [name, setName] = useState('');
  const [color, setColor] = useState(PRESET_COLORS[0]);
  const [icon, setIcon] = useState(CATEGORY_ICONS[0]);

  const openAddModal = useCallback(() => {
    setEditingCategory(null);
    setName('');
    setColor(PRESET_COLORS[0]);
    setIcon(CATEGORY_ICONS[0]);
    setModalVisible(true);
  }, []);

  const openEditModal = useCallback((category: Category) => {
    setEditingCategory(category);
    setName(category.name);
    setColor(category.color);
    setIcon(category.icon);
    setModalVisible(true);
  }, []);

  const handleSave = useCallback(async () => {
    if (!name.trim()) {
      Alert.alert('Required', 'Please enter a category name.');
      return;
    }

    if (editingCategory) {
      await updateCategory({
        ...editingCategory,
        name: name.trim(),
        color,
        icon,
      });
    } else {
      await addCategory({
        id: generateId(),
        name: name.trim(),
        color,
        icon,
        createdAt: new Date().toISOString(),
      });
    }

    setModalVisible(false);
  }, [name, color, icon, editingCategory, addCategory, updateCategory]);

  const handleDelete = useCallback(
    (category: Category) => {
      Alert.alert(
        'Delete Category',
        `Are you sure you want to delete "${category.name}"?`,
        [
          {text: 'Cancel', style: 'cancel'},
          {
            text: 'Delete',
            style: 'destructive',
            onPress: () => deleteCategory(category.id),
          },
        ],
      );
    },
    [deleteCategory],
  );

  const renderCategory = ({item}: {item: Category}) => (
    <View style={styles.categoryItem}>
      <TouchableOpacity
        style={styles.categoryContent}
        onPress={() => openEditModal(item)}>
        <View
          style={[styles.iconBadge, {backgroundColor: item.color + '20'}]}>
          <Text style={styles.iconEmoji}>{getIconEmoji(item.icon)}</Text>
        </View>
        <View>
          <Text style={styles.categoryName}>{item.name}</Text>
          <View style={[styles.colorDot, {backgroundColor: item.color}]} />
        </View>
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
        data={categories}
        keyExtractor={item => item.id}
        renderItem={renderCategory}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>No categories yet</Text>
            <Text style={styles.emptySubtext}>
              Add categories like Food, Transport, etc.
            </Text>
          </View>
        }
      />

      <TouchableOpacity style={styles.addButton} onPress={openAddModal}>
        <Text style={styles.addButtonText}>+ Add Category</Text>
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
              {editingCategory ? 'Edit Category' : 'New Category'}
            </Text>
            <TouchableOpacity onPress={handleSave}>
              <Text style={styles.saveBtn}>Save</Text>
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.modalContent}>
            <Text style={styles.label}>Category Name</Text>
            <TextInput
              style={styles.input}
              placeholder="e.g., Food, Transport, Entertainment"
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

            <IconPicker
              title="Icon"
              selectedIcon={icon}
              onSelectIcon={setIcon}
            />

            {/* Preview */}
            <View style={styles.preview}>
              <Text style={styles.previewLabel}>Preview:</Text>
              <View style={styles.previewItem}>
                <View
                  style={[
                    styles.previewIconBadge,
                    {backgroundColor: color + '20'},
                  ]}>
                  <Text style={styles.previewIconEmoji}>
                    {getIconEmoji(icon)}
                  </Text>
                </View>
                <Text style={styles.previewName}>
                  {name || 'Category Name'}
                </Text>
                <View
                  style={[
                    styles.previewColorDot,
                    {backgroundColor: color},
                  ]}
                />
              </View>
            </View>

            <View style={styles.bottomSpacer} />
          </ScrollView>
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
  categoryItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF',
    borderRadius: 10,
    padding: 14,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#EEE',
  },
  categoryContent: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconBadge: {
    width: 40,
    height: 40,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  iconEmoji: {
    fontSize: 20,
  },
  categoryName: {
    fontSize: 16,
    fontWeight: '500',
    color: '#333',
  },
  colorDot: {
    width: 12,
    height: 4,
    borderRadius: 2,
    marginTop: 4,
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
  previewIconBadge: {
    width: 44,
    height: 44,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },
  previewIconEmoji: {
    fontSize: 22,
  },
  previewName: {
    fontSize: 17,
    fontWeight: '600',
    color: '#333',
    flex: 1,
  },
  previewColorDot: {
    width: 16,
    height: 16,
    borderRadius: 8,
  },
  bottomSpacer: {
    height: 40,
  },
});

export default ManageCategoriesScreen;

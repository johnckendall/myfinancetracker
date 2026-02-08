import React from 'react';
import {View, TouchableOpacity, StyleSheet, Text} from 'react-native';
import {CATEGORY_ICONS} from '../utils/helpers';

interface IconPickerProps {
  selectedIcon: string;
  onSelectIcon: (icon: string) => void;
  title?: string;
}

const ICON_DISPLAY_MAP: Record<string, string> = {
  'restaurant': '🍽️',
  'shopping-cart': '🛒',
  'home': '🏠',
  'directions-car': '🚗',
  'local-hospital': '🏥',
  'school': '🎓',
  'flight': '✈️',
  'fitness-center': '💪',
  'movie': '🎬',
  'pets': '🐾',
  'work': '💼',
  'account-balance': '🏦',
  'card-giftcard': '🎁',
  'phone': '📱',
  'computer': '💻',
  'local-gas-station': '⛽',
  'local-grocery-store': '🏪',
  'local-cafe': '☕',
  'child-care': '👶',
  'beach-access': '🏖️',
  'casino': '🎰',
  'attach-money': '💵',
  'trending-up': '📈',
  'savings': '🏦',
  'receipt': '🧾',
  'payment': '💳',
  'store': '🏬',
  'build': '🔧',
  'brush': '🎨',
  'music-note': '🎵',
};

export function getIconEmoji(iconName: string): string {
  return ICON_DISPLAY_MAP[iconName] || '📌';
}

const IconPicker: React.FC<IconPickerProps> = ({
  selectedIcon,
  onSelectIcon,
  title,
}) => {
  return (
    <View style={styles.container}>
      {title && <Text style={styles.title}>{title}</Text>}
      <View style={styles.grid}>
        {CATEGORY_ICONS.map(icon => (
          <TouchableOpacity
            key={icon}
            style={[
              styles.iconButton,
              selectedIcon === icon && styles.selected,
            ]}
            onPress={() => onSelectIcon(icon)}>
            <Text style={styles.iconText}>{getIconEmoji(icon)}</Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginVertical: 8,
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
    color: '#333',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  iconButton: {
    width: 44,
    height: 44,
    borderRadius: 8,
    backgroundColor: '#F0F0F0',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'transparent',
  },
  selected: {
    borderColor: '#007AFF',
    backgroundColor: '#E8F4FD',
  },
  iconText: {
    fontSize: 22,
  },
});

export default IconPicker;

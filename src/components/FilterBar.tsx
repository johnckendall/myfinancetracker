import React from 'react';
import {View, Text, TouchableOpacity, StyleSheet, ScrollView} from 'react-native';
import {FilterPeriod} from '../models/types';

interface FilterBarProps {
  periods: FilterPeriod[];
  selectedPeriod: FilterPeriod;
  onSelectPeriod: (period: FilterPeriod) => void;
}

const PERIOD_LABELS: Record<FilterPeriod, string> = {
  all: 'All',
  weekly: 'Weekly',
  monthly: 'Monthly',
  annually: 'Annually',
};

const FilterBar: React.FC<FilterBarProps> = ({
  periods,
  selectedPeriod,
  onSelectPeriod,
}) => {
  return (
    <View style={styles.container}>
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        {periods.map(period => (
          <TouchableOpacity
            key={period}
            style={[
              styles.button,
              selectedPeriod === period && styles.activeButton,
            ]}
            onPress={() => onSelectPeriod(period)}>
            <Text
              style={[
                styles.buttonText,
                selectedPeriod === period && styles.activeButtonText,
              ]}>
              {PERIOD_LABELS[period]}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingVertical: 8,
  },
  button: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#F0F0F0',
    marginRight: 8,
  },
  activeButton: {
    backgroundColor: '#007AFF',
  },
  buttonText: {
    fontSize: 14,
    color: '#666',
    fontWeight: '500',
  },
  activeButtonText: {
    color: '#FFF',
  },
});

export default FilterBar;

import React from 'react';
import {View, Text, TouchableOpacity, StyleSheet, ScrollView} from 'react-native';
import {Account} from '../models/types';

interface AccountSelectorProps {
  accounts: Account[];
  selectedAccountId: string;
  onSelectAccount: (id: string) => void;
  includeAll?: boolean;
}

const AccountSelector: React.FC<AccountSelectorProps> = ({
  accounts,
  selectedAccountId,
  onSelectAccount,
  includeAll = true,
}) => {
  return (
    <View style={styles.container}>
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        {includeAll && (
          <TouchableOpacity
            style={[
              styles.chip,
              selectedAccountId === 'all' && styles.activeChip,
            ]}
            onPress={() => onSelectAccount('all')}>
            <Text
              style={[
                styles.chipText,
                selectedAccountId === 'all' && styles.activeChipText,
              ]}>
              All Accounts
            </Text>
          </TouchableOpacity>
        )}
        {accounts.map(account => (
          <TouchableOpacity
            key={account.id}
            style={[
              styles.chip,
              {borderColor: account.color},
              selectedAccountId === account.id && {
                backgroundColor: account.color,
              },
            ]}
            onPress={() => onSelectAccount(account.id)}>
            <View
              style={[styles.colorDot, {backgroundColor: account.color}]}
            />
            <Text
              style={[
                styles.chipText,
                selectedAccountId === account.id && styles.activeChipText,
              ]}>
              {account.name}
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
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#F0F0F0',
    marginRight: 8,
    borderWidth: 1.5,
    borderColor: '#DDD',
  },
  activeChip: {
    backgroundColor: '#007AFF',
    borderColor: '#007AFF',
  },
  chipText: {
    fontSize: 14,
    color: '#333',
    fontWeight: '500',
  },
  activeChipText: {
    color: '#FFF',
  },
  colorDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginRight: 6,
  },
});

export default AccountSelector;

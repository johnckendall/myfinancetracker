import React from 'react';
import {NavigationContainer} from '@react-navigation/native';
import {createBottomTabNavigator} from '@react-navigation/bottom-tabs';
import {createNativeStackNavigator} from '@react-navigation/native-stack';

import TransactionListScreen from '../screens/TransactionListScreen';
import SummaryScreen from '../screens/SummaryScreen';
import SettingsScreen from '../screens/SettingsScreen';
import AddEditTransactionScreen from '../screens/AddEditTransactionScreen';
import ManageAccountsScreen from '../screens/ManageAccountsScreen';
import ManageCategoriesScreen from '../screens/ManageCategoriesScreen';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

function TransactionsStack() {
  return (
    <Stack.Navigator>
      <Stack.Screen
        name="TransactionList"
        component={TransactionListScreen}
        options={{title: 'Transactions'}}
      />
      <Stack.Screen
        name="AddEditTransaction"
        component={AddEditTransactionScreen}
        options={({route}: any) => ({
          title: route.params?.transaction ? 'Edit Transaction' : 'Add Transaction',
        })}
      />
    </Stack.Navigator>
  );
}

function SummaryStack() {
  return (
    <Stack.Navigator>
      <Stack.Screen
        name="SummaryMain"
        component={SummaryScreen}
        options={{title: 'Summary'}}
      />
      <Stack.Screen
        name="AddEditTransaction"
        component={AddEditTransactionScreen}
        options={{title: 'Add Transaction'}}
      />
    </Stack.Navigator>
  );
}

function SettingsStack() {
  return (
    <Stack.Navigator>
      <Stack.Screen
        name="SettingsMain"
        component={SettingsScreen}
        options={{title: 'Settings'}}
      />
      <Stack.Screen
        name="ManageAccounts"
        component={ManageAccountsScreen}
        options={{title: 'Manage Accounts'}}
      />
      <Stack.Screen
        name="ManageCategories"
        component={ManageCategoriesScreen}
        options={{title: 'Manage Categories'}}
      />
    </Stack.Navigator>
  );
}

const TAB_ICONS: Record<string, string> = {
  Transactions: '📋',
  Summary: '📊',
  Settings: '⚙️',
};

const AppNavigator: React.FC = () => {
  return (
    <NavigationContainer>
      <Tab.Navigator
        screenOptions={({route}) => ({
          headerShown: false,
          tabBarLabel: route.name,
          tabBarIcon: () => null,
          tabBarLabelStyle: {
            fontSize: 12,
            fontWeight: '600',
          },
          tabBarActiveTintColor: '#007AFF',
          tabBarInactiveTintColor: '#999',
          tabBarStyle: {
            backgroundColor: '#FFF',
            borderTopColor: '#EEE',
            paddingTop: 4,
          },
          tabBarAccessibilityLabel: route.name,
        })}>
        <Tab.Screen
          name="Transactions"
          component={TransactionsStack}
          options={{
            tabBarLabel: 'Transactions',
            tabBarIcon: ({color, size}: {color: string; size: number}) => (
              <TabIcon emoji="📋" />
            ),
          }}
        />
        <Tab.Screen
          name="Summary"
          component={SummaryStack}
          options={{
            tabBarLabel: 'Summary',
            tabBarIcon: ({color, size}: {color: string; size: number}) => (
              <TabIcon emoji="📊" />
            ),
          }}
        />
        <Tab.Screen
          name="Settings"
          component={SettingsStack}
          options={{
            tabBarLabel: 'Settings',
            tabBarIcon: ({color, size}: {color: string; size: number}) => (
              <TabIcon emoji="⚙️" />
            ),
          }}
        />
      </Tab.Navigator>
    </NavigationContainer>
  );
};

import {Text} from 'react-native';

const TabIcon: React.FC<{emoji: string}> = ({emoji}) => (
  <Text style={{fontSize: 20}}>{emoji}</Text>
);

export default AppNavigator;

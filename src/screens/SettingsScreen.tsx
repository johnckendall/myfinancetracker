import React, {useState, useCallback, useEffect} from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
  ActivityIndicator,
} from 'react-native';
import {useAppContext} from '../store/AppContext';
import DropboxService from '../utils/DropboxService';

interface SettingsScreenProps {
  navigation: any;
}

const SettingsScreen: React.FC<SettingsScreenProps> = ({navigation}) => {
  const {accounts, categories} = useAppContext();
  const [isDropboxConnected, setIsDropboxConnected] = useState(false);
  const [isBackingUp, setIsBackingUp] = useState(false);
  const [isRestoring, setIsRestoring] = useState(false);

  useEffect(() => {
    DropboxService.initialize().then(() => {
      setIsDropboxConnected(DropboxService.isConnected());
    });
  }, []);

  const handleDropboxConnect = useCallback(async () => {
    if (isDropboxConnected) {
      Alert.alert(
        'Disconnect Dropbox',
        'Are you sure you want to disconnect from Dropbox?',
        [
          {text: 'Cancel', style: 'cancel'},
          {
            text: 'Disconnect',
            style: 'destructive',
            onPress: async () => {
              await DropboxService.disconnect();
              setIsDropboxConnected(false);
            },
          },
        ],
      );
    } else {
      await DropboxService.authenticate();
    }
  }, [isDropboxConnected]);

  const handleBackup = useCallback(async () => {
    setIsBackingUp(true);
    await DropboxService.backup();
    setIsBackingUp(false);
  }, []);

  const handleRestore = useCallback(async () => {
    Alert.alert(
      'Restore from Dropbox',
      'This will replace all current data with the latest backup. Continue?',
      [
        {text: 'Cancel', style: 'cancel'},
        {
          text: 'Restore',
          onPress: async () => {
            setIsRestoring(true);
            await DropboxService.restore();
            setIsRestoring(false);
          },
        },
      ],
    );
  }, []);

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* Accounts Section */}
      <Text style={styles.sectionTitle}>Accounts</Text>
      <TouchableOpacity
        style={styles.settingsItem}
        onPress={() => navigation.navigate('ManageAccounts')}>
        <View style={styles.settingsItemLeft}>
          <Text style={styles.settingsItemIcon}>🏦</Text>
          <View>
            <Text style={styles.settingsItemTitle}>Manage Accounts</Text>
            <Text style={styles.settingsItemSubtitle}>
              {accounts.length} account{accounts.length !== 1 ? 's' : ''}
            </Text>
          </View>
        </View>
        <Text style={styles.chevron}>›</Text>
      </TouchableOpacity>

      {/* Categories Section */}
      <Text style={styles.sectionTitle}>Categories</Text>
      <TouchableOpacity
        style={styles.settingsItem}
        onPress={() => navigation.navigate('ManageCategories')}>
        <View style={styles.settingsItemLeft}>
          <Text style={styles.settingsItemIcon}>🏷️</Text>
          <View>
            <Text style={styles.settingsItemTitle}>Manage Categories</Text>
            <Text style={styles.settingsItemSubtitle}>
              {categories.length} categor{categories.length !== 1 ? 'ies' : 'y'}
            </Text>
          </View>
        </View>
        <Text style={styles.chevron}>›</Text>
      </TouchableOpacity>

      {/* Dropbox Backup Section */}
      <Text style={styles.sectionTitle}>Backup & Restore</Text>
      <View style={styles.dropboxSection}>
        <View style={styles.settingsItem}>
          <View style={styles.settingsItemLeft}>
            <Text style={styles.settingsItemIcon}>☁️</Text>
            <View>
              <Text style={styles.settingsItemTitle}>Dropbox</Text>
              <Text style={styles.settingsItemSubtitle}>
                {isDropboxConnected ? 'Connected' : 'Not connected'}
              </Text>
            </View>
          </View>
          <TouchableOpacity
            style={[
              styles.connectBtn,
              isDropboxConnected && styles.disconnectBtn,
            ]}
            onPress={handleDropboxConnect}>
            <Text
              style={[
                styles.connectBtnText,
                isDropboxConnected && styles.disconnectBtnText,
              ]}>
              {isDropboxConnected ? 'Disconnect' : 'Connect'}
            </Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity
          style={[styles.actionBtn, styles.backupBtn]}
          onPress={handleBackup}
          disabled={isBackingUp}>
          {isBackingUp ? (
            <ActivityIndicator color="#FFF" size="small" />
          ) : (
            <>
              <Text style={styles.actionBtnIcon}>⬆️</Text>
              <Text style={styles.actionBtnText}>Backup to Dropbox</Text>
            </>
          )}
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.actionBtn, styles.restoreBtn]}
          onPress={handleRestore}
          disabled={isRestoring}>
          {isRestoring ? (
            <ActivityIndicator color="#007AFF" size="small" />
          ) : (
            <>
              <Text style={styles.actionBtnIcon}>⬇️</Text>
              <Text style={[styles.actionBtnText, styles.restoreBtnText]}>
                Restore from Dropbox
              </Text>
            </>
          )}
        </TouchableOpacity>
      </View>

      {/* App Info */}
      <View style={styles.appInfo}>
        <Text style={styles.appName}>My Finance Tracker</Text>
        <Text style={styles.appVersion}>Version 1.0.0</Text>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  content: {
    padding: 16,
    paddingBottom: 40,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: '#999',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginTop: 20,
    marginBottom: 8,
    marginLeft: 4,
  },
  settingsItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#FFF',
    padding: 14,
    borderRadius: 10,
    marginBottom: 2,
    borderWidth: 1,
    borderColor: '#EEE',
  },
  settingsItemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  settingsItemIcon: {
    fontSize: 24,
    marginRight: 12,
  },
  settingsItemTitle: {
    fontSize: 16,
    fontWeight: '500',
    color: '#333',
  },
  settingsItemSubtitle: {
    fontSize: 13,
    color: '#999',
    marginTop: 1,
  },
  chevron: {
    fontSize: 24,
    color: '#CCC',
    fontWeight: '300',
  },
  dropboxSection: {
    backgroundColor: '#FFF',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#EEE',
    overflow: 'hidden',
  },
  connectBtn: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 16,
    backgroundColor: '#007AFF',
  },
  disconnectBtn: {
    backgroundColor: '#F0F0F0',
  },
  connectBtnText: {
    color: '#FFF',
    fontSize: 14,
    fontWeight: '600',
  },
  disconnectBtnText: {
    color: '#FF3B30',
  },
  actionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 14,
    borderTopWidth: 1,
    borderTopColor: '#EEE',
    gap: 8,
  },
  backupBtn: {
    backgroundColor: '#007AFF',
  },
  restoreBtn: {
    backgroundColor: '#FFF',
  },
  actionBtnIcon: {
    fontSize: 16,
  },
  actionBtnText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#FFF',
  },
  restoreBtnText: {
    color: '#007AFF',
  },
  appInfo: {
    alignItems: 'center',
    marginTop: 40,
  },
  appName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  appVersion: {
    fontSize: 13,
    color: '#999',
    marginTop: 2,
  },
});

export default SettingsScreen;

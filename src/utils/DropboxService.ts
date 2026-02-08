import {Alert, Linking} from 'react-native';
import StorageService from '../store/StorageService';

const DROPBOX_APP_KEY = 'YOUR_DROPBOX_APP_KEY';
const DROPBOX_UPLOAD_URL = 'https://content.dropboxapi.com/2/files/upload';

class DropboxService {
  private accessToken: string | null = null;

  async initialize(): Promise<void> {
    this.accessToken = await StorageService.getDropboxToken();
  }

  isConnected(): boolean {
    return this.accessToken !== null;
  }

  async authenticate(): Promise<void> {
    const authUrl =
      `https://www.dropbox.com/oauth2/authorize?client_id=${DROPBOX_APP_KEY}` +
      '&response_type=token&redirect_uri=myfinancetracker://dropbox-auth';

    const supported = await Linking.canOpenURL(authUrl);
    if (supported) {
      await Linking.openURL(authUrl);
    } else {
      Alert.alert(
        'Error',
        'Cannot open Dropbox authentication. Please install the Dropbox app or use a web browser.',
      );
    }
  }

  async setAccessToken(token: string): Promise<void> {
    this.accessToken = token;
    await StorageService.saveDropboxToken(token);
  }

  async disconnect(): Promise<void> {
    this.accessToken = null;
    await StorageService.clearDropboxToken();
  }

  async backup(): Promise<boolean> {
    if (!this.accessToken) {
      Alert.alert('Error', 'Please connect to Dropbox first.');
      return false;
    }

    try {
      const data = await StorageService.exportAllData();
      const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
      const filename = `/MyFinanceTracker/backup-${timestamp}.json`;

      const response = await fetch(DROPBOX_UPLOAD_URL, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${this.accessToken}`,
          'Content-Type': 'application/octet-stream',
          'Dropbox-API-Arg': JSON.stringify({
            path: filename,
            mode: 'add',
            autorename: true,
            mute: false,
          }),
        },
        body: data,
      });

      if (response.ok) {
        Alert.alert('Success', `Backup saved to Dropbox as ${filename}`);
        return true;
      } else {
        const errorData = await response.json();
        Alert.alert('Backup Failed', errorData.error_summary || 'Unknown error');
        return false;
      }
    } catch (error: any) {
      Alert.alert('Backup Failed', error.message || 'Network error');
      return false;
    }
  }

  async restore(): Promise<boolean> {
    if (!this.accessToken) {
      Alert.alert('Error', 'Please connect to Dropbox first.');
      return false;
    }

    try {
      // List files in the backup folder
      const listResponse = await fetch(
        'https://api.dropboxapi.com/2/files/list_folder',
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${this.accessToken}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            path: '/MyFinanceTracker',
            recursive: false,
          }),
        },
      );

      if (!listResponse.ok) {
        Alert.alert('Restore Failed', 'Could not list backup files.');
        return false;
      }

      const listData = await listResponse.json();
      const files = listData.entries
        .filter((e: any) => e['.tag'] === 'file' && e.name.endsWith('.json'))
        .sort((a: any, b: any) => b.name.localeCompare(a.name));

      if (files.length === 0) {
        Alert.alert('No Backups', 'No backup files found on Dropbox.');
        return false;
      }

      // Download the most recent backup
      const latestFile = files[0];
      const downloadResponse = await fetch(
        'https://content.dropboxapi.com/2/files/download',
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${this.accessToken}`,
            'Dropbox-API-Arg': JSON.stringify({path: latestFile.path_lower}),
          },
        },
      );

      if (!downloadResponse.ok) {
        Alert.alert('Restore Failed', 'Could not download backup file.');
        return false;
      }

      const jsonData = await downloadResponse.text();
      await StorageService.importAllData(jsonData);
      Alert.alert('Success', `Restored from ${latestFile.name}`);
      return true;
    } catch (error: any) {
      Alert.alert('Restore Failed', error.message || 'Network error');
      return false;
    }
  }
}

export default new DropboxService();

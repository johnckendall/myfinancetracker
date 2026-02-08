import React, {useState, useCallback} from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Modal,
  Alert,
  Platform,
} from 'react-native';
import MapView, {Marker, Region, MapPressEvent} from 'react-native-maps';

interface MapLocationPickerProps {
  visible: boolean;
  onClose: () => void;
  onSelectLocation: (name: string, latitude: number, longitude: number) => void;
  initialLatitude?: number;
  initialLongitude?: number;
}

const DEFAULT_REGION: Region = {
  latitude: 37.7749,
  longitude: -122.4194,
  latitudeDelta: 0.05,
  longitudeDelta: 0.05,
};

const MapLocationPicker: React.FC<MapLocationPickerProps> = ({
  visible,
  onClose,
  onSelectLocation,
  initialLatitude,
  initialLongitude,
}) => {
  const [searchText, setSearchText] = useState('');
  const [selectedCoord, setSelectedCoord] = useState<{
    latitude: number;
    longitude: number;
  } | null>(
    initialLatitude && initialLongitude
      ? {latitude: initialLatitude, longitude: initialLongitude}
      : null,
  );
  const [locationName, setLocationName] = useState('');
  const [region, setRegion] = useState<Region>({
    ...DEFAULT_REGION,
    ...(initialLatitude && initialLongitude
      ? {latitude: initialLatitude, longitude: initialLongitude}
      : {}),
  });

  const handleMapPress = useCallback((event: MapPressEvent) => {
    const {coordinate} = event.nativeEvent;
    setSelectedCoord(coordinate);
  }, []);

  const handleSearch = useCallback(async () => {
    if (!searchText.trim()) {
      return;
    }

    try {
      const encoded = encodeURIComponent(searchText.trim());
      const response = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encoded}&limit=1`,
        {
          headers: {
            'User-Agent': 'MyFinanceTracker/1.0',
          },
        },
      );
      const results = await response.json();

      if (results.length > 0) {
        const result = results[0];
        const lat = parseFloat(result.lat);
        const lon = parseFloat(result.lon);
        setRegion({
          latitude: lat,
          longitude: lon,
          latitudeDelta: 0.01,
          longitudeDelta: 0.01,
        });
        setSelectedCoord({latitude: lat, longitude: lon});
        setLocationName(result.display_name.split(',')[0]);
      } else {
        Alert.alert('Not Found', 'No location found for that search.');
      }
    } catch {
      Alert.alert('Error', 'Failed to search location. Check your network connection.');
    }
  }, [searchText]);

  const handleConfirm = useCallback(() => {
    if (!selectedCoord) {
      Alert.alert('Select Location', 'Please tap on the map to select a location.');
      return;
    }
    if (!locationName.trim()) {
      Alert.alert('Enter Name', 'Please enter a name for this location.');
      return;
    }
    onSelectLocation(locationName.trim(), selectedCoord.latitude, selectedCoord.longitude);
    onClose();
  }, [selectedCoord, locationName, onSelectLocation, onClose]);

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet">
      <View style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={onClose}>
            <Text style={styles.cancelBtn}>Cancel</Text>
          </TouchableOpacity>
          <Text style={styles.title}>Select Location</Text>
          <TouchableOpacity onPress={handleConfirm}>
            <Text style={styles.doneBtn}>Done</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.searchRow}>
          <TextInput
            style={styles.searchInput}
            placeholder="Search for a place..."
            placeholderTextColor="#999"
            value={searchText}
            onChangeText={setSearchText}
            onSubmitEditing={handleSearch}
            returnKeyType="search"
          />
          <TouchableOpacity style={styles.searchButton} onPress={handleSearch}>
            <Text style={styles.searchButtonText}>Search</Text>
          </TouchableOpacity>
        </View>

        <MapView
          style={styles.map}
          region={region}
          onRegionChangeComplete={setRegion}
          onPress={handleMapPress}>
          {selectedCoord && (
            <Marker coordinate={selectedCoord} title={locationName || 'Selected'} />
          )}
        </MapView>

        <View style={styles.nameRow}>
          <Text style={styles.label}>Location Name:</Text>
          <TextInput
            style={styles.nameInput}
            placeholder="Enter location name"
            placeholderTextColor="#999"
            value={locationName}
            onChangeText={setLocationName}
          />
        </View>

        {selectedCoord && (
          <Text style={styles.coords}>
            Lat: {selectedCoord.latitude.toFixed(6)}, Lon:{' '}
            {selectedCoord.longitude.toFixed(6)}
          </Text>
        )}
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFF',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#EEE',
    paddingTop: Platform.OS === 'ios' ? 56 : 16,
  },
  title: {
    fontSize: 17,
    fontWeight: '600',
    color: '#333',
  },
  cancelBtn: {
    fontSize: 16,
    color: '#FF3B30',
  },
  doneBtn: {
    fontSize: 16,
    color: '#007AFF',
    fontWeight: '600',
  },
  searchRow: {
    flexDirection: 'row',
    padding: 12,
    gap: 8,
  },
  searchInput: {
    flex: 1,
    height: 40,
    borderWidth: 1,
    borderColor: '#DDD',
    borderRadius: 8,
    paddingHorizontal: 12,
    fontSize: 15,
    color: '#333',
  },
  searchButton: {
    backgroundColor: '#007AFF',
    paddingHorizontal: 16,
    borderRadius: 8,
    justifyContent: 'center',
  },
  searchButtonText: {
    color: '#FFF',
    fontSize: 15,
    fontWeight: '500',
  },
  map: {
    flex: 1,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    gap: 8,
  },
  label: {
    fontSize: 15,
    color: '#333',
    fontWeight: '500',
  },
  nameInput: {
    flex: 1,
    height: 40,
    borderWidth: 1,
    borderColor: '#DDD',
    borderRadius: 8,
    paddingHorizontal: 12,
    fontSize: 15,
    color: '#333',
  },
  coords: {
    textAlign: 'center',
    padding: 8,
    color: '#999',
    fontSize: 12,
    paddingBottom: 24,
  },
});

export default MapLocationPicker;

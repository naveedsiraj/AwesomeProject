import React, { useState, useEffect } from 'react';
import {
  Modal,
  View,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  Platform,
  KeyboardAvoidingView,
  ScrollView,
} from 'react-native';
import MapView, { Marker, PROVIDER_GOOGLE } from 'react-native-maps';
import MyText from '../../../components/Mytext';
import { COLORS } from '../../../Constant/Colors';
import adjust from '../../../hooks/adjust';
import axios from 'axios';
import { Services } from '../../../Constant/Services';
import { showToast } from '../../../utils/show-toast';
import { useAuth } from '../../../context/AuthContext';
import { GooglePlacesAutocomplete } from 'react-native-google-places-autocomplete';

const UpdateLocationModal = ({ visible, onClose, location, onSuccess }: any) => {
  const [locationName, setLocationName] = useState('');
  const [selectedCoords, setSelectedCoords] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const { user } = useAuth();
  const userId = user?.userid;

  // ✅ Pre-fill modal values when opened
  useEffect(() => {
    if (location) {
      setLocationName(location.title || '');
      setSelectedCoords(location.coords || null);
    }
  }, [location]);

  // ✅ Handle map click
  const handleMapPress = (e: any) => {
    const { latitude, longitude } = e.nativeEvent.coordinate;
    setSelectedCoords({ latitude, longitude });
  };

  // ✅ Handle place search selection
  const handlePlaceSelect = (data: any, details: any = null) => {
    if (details?.geometry?.location) {
      const { lat, lng } = details.geometry.location;
      setSelectedCoords({ latitude: lat, longitude: lng });
      setLocationName(data.description || details.name || '');
    }
  };

// ✅ Handle API update
const handleUpdate = async () => {
  if (!locationName || !selectedCoords) {
    return showToast('Please enter a name and select a location.');
  }

  try {
    setLoading(true);

    const payload = {
      id: location.id, // make sure we keep it consistent with parent
      title: locationName,
      address: locationName,
      coords: { latitude: selectedCoords.latitude, longitude: selectedCoords.longitude },
      defaultLocation: location.defaultLocation, // keep default flag
      userId: userId,
      createdAt: location.createdAt,
      updatedAt: new Date().toISOString(),
    };

    // ✅ Call update API
    await axios.post(Services.UPDATE_LOCATION, {
      locationId: payload.id,
      locationName: payload.title,
      coordinates: `${payload.coords.latitude},${payload.coords.longitude}`,
      defaultLocation: payload.defaultLocation,
      userId: userId,
      createdAt: payload.createdAt,
      updatedAt: payload.updatedAt,
    });

    // ✅ Call default location API right after update
    if (payload.id) {
      await axios.post(Services.SET_DEFAULT_LOCATION, { locationId: payload.id });
    }

    showToast('Location updated successfully');

    // ✅ Pass updated location back to parent
    if (onSuccess) onSuccess(payload);

    onClose();
  } catch (err: any) {
    console.log('Update Location Error:', err.message);
    showToast('Failed to update location');
  } finally {
    setLoading(false);
  }
};


  return (
    <Modal visible={visible} transparent animationType="slide">
      <KeyboardAvoidingView
        style={styles.overlay}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={styles.modalContainer}>
          <ScrollView
            contentContainerStyle={styles.scrollContainer}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            <MyText h6 bold color={COLORS.textcolor} style={styles.title}>
              Update Location
            </MyText>

            {/* Google Places Search */}
            <View style={styles.autocompleteWrapper}>
              <GooglePlacesAutocomplete
                placeholder="Search location"
                onPress={handlePlaceSelect}
                fetchDetails={true}
                query={{
                  key: 'AIzaSyBTTE9RYtly1TyYzHLSW2RZYQmNQEf5LfE', // 🔑 replace with your API key
                  language: 'en',
                  types: 'geocode',
                }}
                debounce={200}
                minLength={2}
                enablePoweredByContainer={false}
                textInputProps={{
                  placeholderTextColor: COLORS.gray,
                  style: styles.autocompleteTextInput,
                }}
                styles={{
                  container: styles.autocompleteContainer,
                  textInputContainer: styles.autocompleteInputContainer,
                  textInput: styles.autocompleteInput,
                  listView: styles.autocompleteList,
                  row: styles.autocompleteRow,
                }}
                nearbyPlacesAPI="GooglePlacesSearch"
              />
            </View>

            {/* Map */}
            <MapView
              style={styles.map}
              region={
                selectedCoords
                  ? {
                      latitude: selectedCoords.latitude,
                      longitude: selectedCoords.longitude,
                      latitudeDelta: 0.01,
                      longitudeDelta: 0.01,
                    }
                  : undefined
              }
              onPress={handleMapPress}
              provider={PROVIDER_GOOGLE}
            >
              {selectedCoords && (
                <Marker
                  coordinate={selectedCoords}
                  title="Selected Location"
                  description={locationName}
                />
              )}
            </MapView>

            {/* Location Name Input */}
            <TextInput
              placeholder="Location Name"
              placeholderTextColor={COLORS.gray}
              style={styles.input}
              value={locationName}
              onChangeText={setLocationName}
            />

            {/* Action Buttons */}
            <View style={styles.buttonRow}>
              <TouchableOpacity
                style={[styles.button, styles.cancelButton]}
                onPress={onClose}
                disabled={loading}
              >
                <MyText color={COLORS.white}>Cancel</MyText>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.button,
                  styles.updateButton,
                  (loading || !locationName || !selectedCoords) &&
                    styles.disabledButton,
                ]}
                onPress={handleUpdate}
                disabled={loading || !locationName || !selectedCoords}
              >
                <MyText color={COLORS.white}>
                  {loading ? 'Updating...' : 'Update'}
                </MyText>
              </TouchableOpacity>
            </View>
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: adjust(16),
  },
  modalContainer: {
    width: '100%',
    backgroundColor: '#fff',
    borderRadius: adjust(12),
    padding: adjust(20),
    maxHeight: Platform.OS === 'ios' ? '85%' : '90%',
  },
  scrollContainer: {
    flexGrow: 1,
  },
  title: {
    textAlign: 'center',
    marginBottom: adjust(20),
  },
  autocompleteWrapper: {
    marginBottom: adjust(12),
  },
  autocompleteContainer: {
    flex: 0,
    width: '100%',
  },
  autocompleteInputContainer: {
    backgroundColor: Platform.OS === 'ios' ? '#f8f9fa' : '#f9f9f9',
    borderRadius: adjust(8),
    borderWidth: 1,
    borderColor: Platform.OS === 'ios' ? '#e1e5e9' : COLORS.gray,
    paddingHorizontal: 0,
  },
  autocompleteInput: {
    backgroundColor: 'transparent',
    height: Platform.OS === 'ios' ? adjust(50) : adjust(48),
    paddingHorizontal: adjust(19),
    paddingVertical: Platform.OS === 'ios' ? adjust(15) : adjust(12),
    fontSize: Platform.OS === 'ios' ? adjust(16) : adjust(14),
    color: COLORS.textcolor,
    borderRadius: adjust(8),
    fontWeight: Platform.OS === 'ios' ? '400' : 'normal',
    lineHeight: Platform.OS === 'ios' ? adjust(20) : undefined,
  },
  autocompleteTextInput: {
    color: COLORS.textcolor,
    fontSize: adjust(12),
    fontWeight: '400',
    paddingVertical: adjust(5),
  },
  autocompleteList: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: Platform.OS === 'ios' ? '#e1e5e9' : COLORS.gray,
    borderTopWidth: 0,
    borderBottomLeftRadius: adjust(8),
    borderBottomRightRadius: adjust(8),
    maxHeight: adjust(150),
  },
  autocompleteRow: {
    backgroundColor: '#fff',
    paddingHorizontal: adjust(12),
    paddingVertical: adjust(8),
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  map: {
    height: adjust(200),
    width: '100%',
    marginVertical: adjust(16),
    borderRadius: adjust(8),
  },
  input: {
    borderWidth: 1,
    borderColor: COLORS.gray,
    borderRadius: adjust(8),
    paddingHorizontal: adjust(12),
    paddingVertical: adjust(12),
    marginTop: adjust(8),
    color: COLORS.textcolor,
    backgroundColor: '#f9f9f9',
    fontSize: adjust(14),
    height: adjust(48),
  },
  buttonRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: adjust(24),
    gap: adjust(10),
  },
  button: {
    flex: 1,
    paddingVertical: adjust(12),
    borderRadius: adjust(8),
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: adjust(44),
  },
  cancelButton: {
    backgroundColor: COLORS.gray,
  },
  updateButton: {
    backgroundColor: COLORS.mainButtonscolor,
  },
  disabledButton: {
    opacity: 0.6,
  },
});

export default UpdateLocationModal;

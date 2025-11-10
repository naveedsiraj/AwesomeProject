import React, { useState } from 'react';
import {
    StyleSheet,
    View,
    Modal,
    TouchableOpacity,
    TextInput,
    ScrollView,
    KeyboardAvoidingView,
    Platform,
} from 'react-native';
import MapView, { Marker, PROVIDER_GOOGLE } from 'react-native-maps';
import MyText from '../../../components/Mytext';
import { COLORS } from '../../../Constant/Colors';
import adjust from '../../../hooks/adjust';
import axios from 'axios';
import { Services } from '../../../Constant/Services';
import { useAuth } from '../../../context/AuthContext';
import { showToast } from '../../../utils/show-toast';
import { GooglePlacesAutocomplete } from 'react-native-google-places-autocomplete';

const AddLocationModal = ({ visible, onClose, onSuccess }: any) => {
    const { user } = useAuth();
    const [locationName, setLocationName] = useState('');
    const [selectedCoords, setSelectedCoords] = useState<any>(null);
    const [loading, setLoading] = useState(false);

    const userId = user?.userid;

    const generateUUID = () =>
        'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
            const r = (Math.random() * 16) | 0;
            const v = c === 'x' ? r : (r & 0x3) | 0x8;
            return v.toString(16);
        });

    const handleMapPress = (e: any) => {
        const { latitude, longitude } = e.nativeEvent.coordinate;
        setSelectedCoords({ latitude, longitude });
    };

    const handlePlaceSelect = (data: any, details: any = null) => {
        if (details?.geometry?.location) {
            const { lat, lng } = details.geometry.location;
            setSelectedCoords({ latitude: lat, longitude: lng });
            setLocationName(data.description || details.name || '');
        }
    };

    const handleAddLocation = async () => {
        if (!locationName || !selectedCoords) {
            return showToast('Please search or select a location.');
        }
        try {
            setLoading(true);
            const payload = {
                locationId: generateUUID(),
                locationName,
                coordinates: `${selectedCoords.latitude},${selectedCoords.longitude}`,
                defaultLocation: false,
                userId,
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString(),
            };
            await axios.post(Services.ADD_LOCATION, payload);
            if (onSuccess) onSuccess(payload);
            onClose();
            setLocationName('');
            setSelectedCoords(null);
        } catch (err: any) {
            console.log('Add Location Error:', err.message);
            showToast('Failed to add location');
        } finally {
            setLoading(false);
        }
    };

    return (
        <Modal visible={visible} transparent animationType="slide">
            <KeyboardAvoidingView
                style={styles.overlay}
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            >
                <View style={styles.modalContainer}>
                    <ScrollView
                        contentContainerStyle={styles.scrollContainer}
                        keyboardShouldPersistTaps="handled"
                        showsVerticalScrollIndicator={false}
                    >
                        <MyText h6 bold color={COLORS.textcolor} style={styles.title}>
                            Add New Location
                        </MyText>

                        <View style={styles.autocompleteWrapper}>
                            <GooglePlacesAutocomplete
                                placeholder="Search location"
                                onPress={handlePlaceSelect}
                                fetchDetails={true}
                                query={{
                                    key: 'AIzaSyBTTE9RYtly1TyYzHLSW2RZYQmNQEf5LfE',
                                    language: 'en',
                                    types: 'geocode',
                                }}
                                debounce={200}
                                minLength={2}
                                enablePoweredByContainer={false}
                                textInputProps={{
                                    placeholderTextColor: COLORS.gray,
                                }}
                                styles={{
                                    container: styles.autocompleteContainer,
                                    textInputContainer: styles.autocompleteInputContainer,
                                    textInput: styles.autocompleteInput, // ✅ only use this
                                    listView: styles.autocompleteList,
                                    row: styles.autocompleteRow,
                                }}
                                nearbyPlacesAPI="GooglePlacesSearch"
                            />

                        </View>

                        <MapView
                            style={styles.map}
                            initialRegion={{
                                latitude: 34.7958,
                                longitude: 72.4258,
                                latitudeDelta: 0.5,
                                longitudeDelta: 0.5,
                            }}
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

                        <TextInput
                            placeholder="Location Name"
                            placeholderTextColor={COLORS.gray}
                            style={styles.input}
                            value={locationName}
                            onChangeText={setLocationName}
                        />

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
                                    styles.addButton,
                                    (loading || !locationName || !selectedCoords) && styles.disabledButton
                                ]}
                                onPress={handleAddLocation}
                                disabled={loading || !locationName || !selectedCoords}
                            >
                                <MyText color={COLORS.white}>
                                    {loading ? 'Adding...' : 'Add'}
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
        paddingHorizontal: adjust(8),
        paddingVertical: Platform.OS === 'ios' ? adjust(50) : adjust(20),
    },
    modalContainer: {
        width: '100%',
        maxHeight: Platform.OS === 'ios' ? '85%' : '90%',
        backgroundColor: '#fff',
        borderRadius: adjust(12),
        padding: adjust(20),
    },
    scrollContainer: {
        flexGrow: 1,
        paddingBottom: adjust(10),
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
        backgroundColor: '#f9f9f9',
        borderRadius: adjust(8),
        borderWidth: 1,
        borderColor: COLORS.gray,
    },
    autocompleteInput: {
        paddingHorizontal: adjust(1),
        fontSize: adjust(14),
        color: COLORS.textcolor,
    },
    autocompleteList: {
        backgroundColor: '#fff',
        borderWidth: 1,
        borderColor: COLORS.gray,
        borderTopWidth: 0,
        borderBottomLeftRadius: adjust(8),
        borderBottomRightRadius: adjust(8),
        maxHeight: adjust(150),
    },
    autocompleteRow: {
        backgroundColor: '#fff',
        paddingHorizontal: adjust(12),
        paddingVertical: adjust(10),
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
        borderColor: Platform.OS === 'ios' ? '#e1e5e9' : COLORS.gray,
        borderRadius: adjust(8),
        paddingHorizontal: adjust(12),
        paddingVertical: Platform.OS === 'ios' ? adjust(15) : adjust(12),
        marginTop: adjust(8),
        color: COLORS.textcolor,
        backgroundColor: Platform.OS === 'ios' ? '#f8f9fa' : '#f9f9f9',
        fontSize: Platform.OS === 'ios' ? adjust(16) : adjust(14),
        height: Platform.OS === 'ios' ? adjust(50) : adjust(48),
        fontWeight: Platform.OS === 'ios' ? '400' : 'normal',
        lineHeight: Platform.OS === 'ios' ? adjust(20) : undefined,
        textAlignVertical: 'center',
    },
    buttonRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginTop: adjust(24),
        gap: Platform.OS === 'ios' ? adjust(12) : adjust(10),
    },
    button: {
        flex: 1,
        paddingVertical: Platform.OS === 'ios' ? adjust(12) : adjust(12),
        paddingHorizontal: adjust(16),
        borderRadius: Platform.OS === 'ios' ? adjust(10) : adjust(8),
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: Platform.OS === 'ios' ? adjust(44) : adjust(48),
    },
    cancelButton: {
        backgroundColor: Platform.OS === 'ios' ? '#8e8e93' : COLORS.gray,
    },
    addButton: {
        backgroundColor: COLORS.mainButtonscolor,
    },
    disabledButton: {
        opacity: Platform.OS === 'ios' ? 0.5 : 0.6,
    },
});

export default AddLocationModal;
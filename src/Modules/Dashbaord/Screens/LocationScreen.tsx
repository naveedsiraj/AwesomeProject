import React, { useEffect, useState } from 'react';
import { StyleSheet, View, TouchableOpacity, Image, ScrollView } from 'react-native';
import MyText from '../../../components/Mytext';
import { COLORS } from '../../../Constant/Colors';
import adjust from '../../../hooks/adjust';
import MapView, { Marker, PROVIDER_GOOGLE } from 'react-native-maps';
import Header from '../../../components/Header';
import { useNavigation } from '@react-navigation/native';
import CustomLoader from "../../../components/CustomLoader";
import { useAuth } from "../../../context/AuthContext";
import { IMAGES_PATH } from '../../../Constant/ImagesPath';
import UpdateLocationModal from '../Components/Updatelocationmodal';
import axios from 'axios';
import { Services } from '../../../Constant/Services';
import { showToast } from '../../../utils/show-toast';
import AddLocationModal from "../Components/Addlocationmodal";

const LocationScreen = () => {
    const { user, setlocation }: any = useAuth();
    const { goBack }: any = useNavigation();
    const [loading, setLoading] = useState(false);
    const [editModalVisible, setEditModalVisible] = useState(false);
    const [selectedLocation, setSelectedLocation] = useState<any>(null);
    const [addModalVisible, setAddModalVisible] = useState(false);
    const [locations, setLocations] = useState<any[]>([]);

    console.log({ locations })

    const handleSelectLocation = async (loc: any) => {
        if (loading) return;
        try {
            setLoading(true);

            // Call backend API
            await axios.post(Services.SET_DEFAULT_LOCATION, {
                locationId: loc.id,
            });

            // Update local state
            const updated = locations.map((item) => ({
                ...item,
                defaultLocation: item.id === loc.id,
            }));
            setLocations(updated);

            // Update context (global state)
            setlocation(loc);
            fetchLocations()
            showToast(`${loc.title} set as default`);
        } catch (error: any) {
            console.log("Set default location error:", error.message);
            showToast("Failed to set default location");
        } finally {
            setLoading(false);
        }
    };

    /** ✅ Fetch locations only */
    const fetchLocations = async () => {
        try {
            setLoading(true);
            const payload = {
                predicate: `WHERE "UserId" = '${user.userid}'`
            };

            const res = await axios.post(Services.GET_LOCATION_FIND_BY, payload);

            if (res?.data?.data?.length > 0) {
                const formatted = res.data.data.map((loc: any) => {
                    const [lat, lng] = loc.coordinates.split(",").map(Number);
                    return {
                        id: loc.locationId,
                        title: loc.locationName,
                        address: loc.locationName,
                        coords: { latitude: lat, longitude: lng },
                        defaultLocation: loc.defaultLocation,
                    };
                });

                setLocations(formatted);

            } else {
                setLocations([]);
            }
        } catch (err: any) {
            console.log("Fetch Locations Error:", err.message);
            setLocations([]);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchLocations();
    }, []);

    const handleEdit = (loc: any) => {
        setSelectedLocation(loc);
        setEditModalVisible(true);
    };

    return (
        <View style={styles.container}>
            <CustomLoader visible={loading} />
            <Header title="Location Screen" iconSource={IMAGES_PATH.BackIcon} onPress={() => goBack()} />

            {/* Map */}
            <MapView
                style={styles.map}
                initialRegion={{
                    latitude: locations.length > 0 ? locations[0].coords.latitude : 34.7958,
                    longitude: locations.length > 0 ? locations[0].coords.longitude : 72.4258,
                    latitudeDelta: 5,
                    longitudeDelta: 5,
                }}
                provider={PROVIDER_GOOGLE}
            >
                {locations.map((loc) => (
                    <Marker
                        key={loc.id}
                        coordinate={loc.coords}
                        title={loc.title}
                        description={loc.address}
                        pinColor={loc.defaultLocation ? COLORS.mainButtonscolor : "red"}
                    />
                ))}
            </MapView>

            {/* Scrollable cards */}
            <ScrollView
                style={{ flex: 1 }}
                contentContainerStyle={{ paddingBottom: adjust(80) }}
                showsVerticalScrollIndicator={false}
            >
                {locations.map((loc) => (
                    <TouchableOpacity
                        key={loc.id}
                        style={[
                            styles.locationCard,
                            loc.defaultLocation && { borderColor: COLORS.mainButtonscolor, borderWidth: 2 }
                        ]}
                        onPress={() => handleSelectLocation(loc)} // ✅ card itself updates default
                    >
                        <View style={styles.cardHeader}>
                            <MyText h6 color={COLORS.textcolor} style={styles.locationTitle}>
                                {loc.title} {loc.defaultLocation ? "(Default)" : ""}
                            </MyText>

                            <View style={styles.iconRow}>
                                {/* Edit */}
                                <TouchableOpacity onPress={() => handleEdit(loc)}>
                                    <Image source={IMAGES_PATH.EDIT} style={styles.icon} />
                                </TouchableOpacity>

                                {/* ✅ Active Location Icon */}
                                {loc.defaultLocation ? (
                                    <Image source={IMAGES_PATH.ACTIVE} style={styles.icon} />
                                ) : null}
                            </View>
                        </View>

                        <MyText p color={COLORS.gray} style={styles.locationAddress}>
                            {loc.address}
                        </MyText>
                    </TouchableOpacity>
                ))}

                {/* Add Button */}
                <TouchableOpacity
                    style={[styles.addButton, { marginTop: adjust(20) }]}
                    onPress={() => setAddModalVisible(true)}
                >
                    <MyText h6 bold color={COLORS.white}>
                        + Add Location
                    </MyText>
                </TouchableOpacity>
            </ScrollView>

            {/* Update Modal */}
            <UpdateLocationModal
                visible={editModalVisible}
                onClose={() => setEditModalVisible(false)}
                location={selectedLocation}
                onSuccess={async () => {
                    setEditModalVisible(false);
                    await fetchLocations();
                }}
            />

            {/* Add Modal */}
            <AddLocationModal
                visible={addModalVisible}
                onClose={() => setAddModalVisible(false)}
                onSuccess={() => {
                    setAddModalVisible(false);
                    fetchLocations();
                }}
            />
        </View>
    );
};


const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.screenbackgroundcolor,
        paddingHorizontal: adjust(12),
    },
    map: {
        height: adjust(200),
        marginVertical: adjust(10),
        borderRadius: adjust(8),
    },
    locationCard: {
        width: '100%',
        backgroundColor: '#fff',
        padding: adjust(12),
        marginVertical: adjust(8),
        borderRadius: adjust(8),
        borderWidth: 1,
        borderColor: COLORS.gray,
    },
    cardHeader: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
    },
    iconRow: {
        flexDirection: "row",
        alignItems: "center",
        gap: adjust(10),
    },
    locationTitle: {
        marginBottom: adjust(4),
        width: adjust(80)
    },
    locationAddress: {
        fontSize: adjust(12),
        color: COLORS.gray,
        marginTop: adjust(4),
    },
    addButton: {
        width: "100%",
        backgroundColor: COLORS.mainButtonscolor,
        height: adjust(40),
        borderRadius: adjust(8),
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: adjust(12),
        marginBottom: adjust(20),
    },
    icon: {
        width: adjust(20),
        height: adjust(20),
        tintColor: COLORS.mainButtonscolor,
    },
});

export default LocationScreen;

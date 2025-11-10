import React, { useEffect, useState, useRef } from 'react';
import { StyleSheet, View, ScrollView, TouchableOpacity } from 'react-native';
import MyText from '../../components/Mytext';
import { COLORS } from '../../Constant/Colors';
import adjust from '../../hooks/adjust';
import MapView, { Marker, PROVIDER_GOOGLE } from 'react-native-maps';
import Header from '../../components/Header';
import { useNavigation } from '@react-navigation/native';
import { SCREEN_NAMES } from '../../Constant/Screennames';
import axios from 'axios';
import CustomLoader from "../../components/CustomLoader";
import { Services } from '../../Constant/Services';
import { useAuth } from "../../context/AuthContext";
import AddLocationModal from "./Components/Addlocationmodal";
import { showToast } from '../../utils/show-toast';

const LocationSelectionScreen = () => {
  const { user, setlocation } = useAuth();
  const { navigate }: any = useNavigation();
  const [locations, setLocations] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalVisible, setModalVisible] = useState(false);
  const [mapReady, setMapReady] = useState(false);
  const mapRef = useRef<MapView>(null);
  const isMounted = useRef(true);

  useEffect(() => {
    isMounted.current = true;
    fetchLocations();

    return () => {
      isMounted.current = false;
    };
  }, []);


  const setDefaultLocation = async (defaultLocation: any) => {
    if (!isMounted.current) return;

    // Add null/undefined checks
    if (!defaultLocation) {
      console.log("No default location provided");
      if (setlocation) {
        await setlocation(null);
      }
      return;
    }

    try {
      if (defaultLocation?.id) {
        await axios.post(Services.SET_DEFAULT_LOCATION, {
          locationId: defaultLocation.id,
        });

        if (setlocation && isMounted.current) {
          await setlocation([defaultLocation]);
          showToast("Location set as default");
        }
      } else {
        if (setlocation && isMounted.current) {
          await setlocation(null);
          showToast("No location selected");
        }
      }
    } catch (error: any) {
      console.log("Set default location error:", error.message);
      if (isMounted.current) {
        showToast("Failed to set default location");
      }
    }
  };

  const fetchLocations = async () => {
    // Add user check
    if (!user?.userid) {
      console.log("No user ID available");
      if (isMounted.current) {
        setLocations([]);
        setLoading(false);
      }
      return;
    }

    try {
      if (isMounted.current) {
        setLoading(true);
      }

      const payload = {
        predicate: `WHERE "UserId" = '${user.userid}'`
      };

      const res = await axios.post(Services.GET_LOCATION_FIND_BY, payload);

      if (!isMounted.current) return;

      if (res?.data?.data && Array.isArray(res.data.data) && res.data.data.length > 0) {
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

        // Only set default location if we have locations
        if (formatted.length > 0 && formatted[0]) {
          await setDefaultLocation(formatted[0]);
        }
      } else {
        setLocations([]);
        if (setlocation) {
          await setlocation(null);
        }
      }
    } catch (err: any) {
      console.log("Fetch Locations Error:", err.message);
      if (isMounted.current) {
        setLocations([]);
        if (setlocation) {
          await setlocation(null);
        }
      }
    } finally {
      if (isMounted.current) {
        setLoading(false);
      }
    }
  };

  const handleMapReady = () => {
    setMapReady(true);
  };

  if (loading) {
    return <CustomLoader />
  }

  const defaultRegion = {
    latitude: 34.7958, // Swat default
    longitude: 72.4258,
    latitudeDelta: 5,
    longitudeDelta: 5,
  };

  const mapRegion = locations.length > 0 && locations[0]?.coords?.latitude && locations[0]?.coords?.longitude
    ? {
      latitude: locations[0].coords.latitude,
      longitude: locations[0].coords.longitude,
      latitudeDelta: 5,
      longitudeDelta: 5,
    }
    : defaultRegion;

  return (
    <View style={styles.container}>
      <Header title="Location Screen" />

      {!loading && (
        <MapView
          ref={mapRef}
          style={styles.map}
          initialRegion={mapRegion}
          provider={PROVIDER_GOOGLE}
          onMapReady={handleMapReady}
          loadingEnabled={true}
          loadingIndicatorColor={COLORS.mainButtonscolor}
          loadingBackgroundColor={COLORS.screenbackgroundcolor}
        >
          {mapReady && locations.length > 0 &&
            locations.map((location) => (
              location?.coords?.latitude && location?.coords?.longitude ? (
                <Marker
                  key={location.id}
                  coordinate={location.coords}
                  title={location.title || ''}
                  description={location.address || ''}
                />
              ) : null
            ))}
        </MapView>
      )}

      <ScrollView style={styles.listContainer}>
        {locations.length > 0 ? (
          <>
            {locations.map((location) => (
              <View
                key={location.id}
                style={styles.locationCard}
              >
                <MyText h6 color={COLORS.textcolor} style={styles.locationTitle}>
                  {location.title}
                </MyText>
                <MyText p color={COLORS.gray} style={styles.locationAddress}>
                  {location.address}
                </MyText>
              </View>
            ))}


            <TouchableOpacity
              style={styles.addButton}
              onPress={() => setModalVisible(true)}
            >
              <MyText h6 bold color={COLORS.white}>
                + Add another location
              </MyText>
            </TouchableOpacity>
          </>
        ) : (
          !loading && (
            <View style={styles.emptyContainer}>
              <MyText h6 color={COLORS.gray}>
                No locations found.
              </MyText>


              <TouchableOpacity
                style={[styles.addButton, { marginTop: adjust(20) }]}
                onPress={() => setModalVisible(true)}
              >
                <MyText h6 bold color={COLORS.white}>
                  + Add Location
                </MyText>
              </TouchableOpacity>
            </View>
          )
        )}
      </ScrollView>

      {/* ✅ Add Location Modal */}
      <AddLocationModal
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
        onSuccess={() => {
          setModalVisible(false);
          fetchLocations(); // refresh after adding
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
  listContainer: {
    flex: 1,
  },
  locationCard: {
    width: '100%',
    backgroundColor: '#fff',
    padding: adjust(12),
    marginVertical: adjust(8),
    borderRadius: adjust(8),
    borderWidth: 1.5,
    borderColor: COLORS.mainButtonscolor,
  },
  locationTitle: {
    marginBottom: adjust(4),
  },
  locationAddress: {
    fontSize: adjust(12),
    color: COLORS.gray,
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
  emptyContainer: {
    alignItems: "center",
    justifyContent: "center",
    marginTop: adjust(30),
  },
});

export default LocationSelectionScreen;
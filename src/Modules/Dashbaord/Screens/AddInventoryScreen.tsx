import React, { useEffect, useState } from 'react';
import {
  StyleSheet,
  View,
  ScrollView,
  SafeAreaView,
  StatusBar,
  TouchableOpacity,
} from 'react-native';

import MyText from '../../../components/Mytext';
import { COLORS } from '../../../Constant/Colors';
import adjust from '../../../hooks/adjust';
import Header from '../../../components/Header';
import { IMAGES_PATH } from '../../../Constant/ImagesPath';
import { useCameraPermission } from '../../../utils/useCameraPermission';
import CameraScanner from '../Components/CameraScanner';
import ScannedBarcodeCard from '../Components/ScannedBarcodeCard';
import InventoryForm from '../Components/InventoryForm';
import { showToast } from '../../../utils/show-toast';
import { useNavigation } from '@react-navigation/native';
import { useAuth } from "../../../context/AuthContext";
import axios from 'axios';
import { Services } from '../../../Constant/Services';
import CustomLoader from '../../../components/CustomLoader';

const AddInventoryScreen = () => {
  const { location, user }: any = useAuth();
  const [itemName, setItemName] = useState('');
  const [type, setType] = useState('');
  const [volume, setVolume] = useState('');
  const [fillLevel, setFillLevel] = useState('');
  const [openedDate, setOpenedDate] = useState('');
  const [lastUpdated, setLastUpdated] = useState('');
  const [numberOfBottles, setNumberOfBottles] = useState('');
  const [imageBase64, setImageBase64] = useState<string | null>(null);
  const [barSubLocation, setbarSubLocation] = useState<string | null>('');
  const [itemTypes, setItemTypes] = useState<{ label: string; value: string }[]>([]);

  const [showCamera, setShowCamera] = useState(false);
  const [scannedBarcode, setScannedBarcode] = useState('');
  const [loading, setLoading] = useState(false);


  console.log("type ", type)


  const { goBack } = useNavigation();
  const { check, request } = useCameraPermission();

  const Location = location?.[0]?.id;
  const UserId = user?.userid;


  useEffect(() => {
    const now = new Date().toLocaleString();
    setOpenedDate(now);
    setLastUpdated(now);
    setOpenedDate(now);
    getItemType()
  }, []);

  const getItemType = async () => {
    try {
      setLoading(true);

      const response = await axios.get(Services.ITEM_TYPES);

      console.log("respose item type:", response)
      if (response?.data?.data && Array.isArray(response.data.data)) {
        const formatted = response.data.data.map((item: any) => ({
          label: item.fullName,
          value: item.itemTypeId,
        }));

        setItemTypes(formatted);
      } else {
        console.warn('Invalid API response format');
      }

    } catch (error) {
      console.error('Error fetching item types:', error);
    } finally {
      setLoading(false);
    }
  };

  const generateGUID = () => {
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
      const r = (Math.random() * 16) | 0,
        v = c === 'x' ? r : (r & 0x3) | 0x8;
      return v.toString(16);
    });
  };

  const onBarcodeDetected = (value: any) => {
    console.log('✅ Barcode detected:', value);
    setScannedBarcode(value);
    setShowCamera(false);
  };

  const handleScanBarcode = async () => {
    try {
      let currentStatus = await check();
      console.log('📷 Current camera permission status:', currentStatus);

      if (currentStatus !== 'authorized') {
        console.log('⚠️ Permission not authorized, requesting...');
        await request();

        // ⏳ Small delay + re-check after request to let iOS update
        await new Promise(resolve => setTimeout(resolve, 500));
        currentStatus = await check();
        console.log('🔁 Final camera permission status after re-check:', currentStatus);

        if (currentStatus !== 'authorized') {
          console.log('❌ Permission still denied — showing toast');
          return showToast('Permission Denied', 'Camera access is required to scan barcodes.');
        }
      }

      console.log('✅ Permission granted — opening camera...');
      setShowCamera(true);
      setScannedBarcode('');
    } catch (error) {
      console.error('🚨 Error while handling barcode scan:', error);
      showToast('Error', 'An unexpected error occurred while accessing the camera.');
    }
  };



  const handleCancelScan = () => {
    setShowCamera(false);
  };

  const clearFormFields = () => {
    setItemName('');
    setType('');
    setVolume('');
    setFillLevel('');
    setOpenedDate('');
    setLastUpdated('');
    setNumberOfBottles('');
    setImageBase64(null);
    setbarSubLocation('');
  };

  const resetAll = () => {
    clearFormFields();
    setScannedBarcode('');
  };

  const handleSubmit = async () => {
    setLoading(true);
    try {
      if (!itemName || !scannedBarcode) {
        setLoading(false);
        return showToast("Error", "Please fill in required fields and scan barcode");
      }

      const currentTime = new Date().toISOString();
      setLastUpdated(new Date().toLocaleString()); // update only when submitted

      const itemId = generateGUID();

      const payload = {
        itemId,
        itemName,
        volume,
        fillLevel,
        quantity: Number(numberOfBottles) || 0,
        locationId: Location,
        userId: UserId,
        handledBy: user?.username || "Unknown",
        handledAt: currentTime,
        barcode: scannedBarcode,
        barcodeImage: null,
        imageUrl: imageBase64 || null,
        createdAt: currentTime,
        updatedAt: currentTime,
        barSubLocation: barSubLocation || "N/A",
      };

      const response = await axios.post(Services.ADD_INVENTORY, payload, {
        headers: { "Content-Type": "application/json" },
      });

      console.log("✅ Inventory added:", response.data);
      showToast("Inventory added successfully");
      resetAll();
    } catch (error) {
      console.error("❌ Error submitting inventory:", error);
      showToast("Error", "Failed to add inventory");
    } finally {
      setLoading(false);
    }
  };



  if (loading) return <CustomLoader visible={loading} />;

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />
      {showCamera ? (
        <View style={styles.cameraContainer}>
          <View style={styles.cameraHeader}>
            <MyText h4 bold color={COLORS.white}>
              Scan Barcode
            </MyText>
          </View>
          <CameraScanner
            visible={showCamera}
            onDetected={onBarcodeDetected}
            onCancel={handleCancelScan}
          />
        </View>
      ) : (
        <>
          <Header
            title={'Add New Inventory'}
            iconSource={IMAGES_PATH.BackIcon}
            onPress={() => goBack()}
          />

          <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
            <View style={styles.scanButtonContainer}>
              <TouchableOpacity style={styles.scanButton} onPress={handleScanBarcode}>
                <MyText h5 bold color={COLORS.white}>
                  {scannedBarcode ? 'Scan New Barcode' : 'Scan Barcode'}
                </MyText>
              </TouchableOpacity>
            </View>

            {scannedBarcode ? (
              <>
                <ScannedBarcodeCard value={scannedBarcode} />
                <InventoryForm
                  scannedBarcode={scannedBarcode}
                  itemName={itemName}
                  setItemName={setItemName}
                  type={type}
                  setType={setType}
                  volume={volume}
                  setVolume={setVolume}
                  fillLevel={fillLevel}
                  setFillLevel={setFillLevel}
                  openedDate={openedDate}
                  setOpenedDate={setOpenedDate}
                  lastUpdated={lastUpdated}
                  numberOfBottles={numberOfBottles}
                  setNumberOfBottles={setNumberOfBottles}
                  imageBase64={imageBase64}
                  setImageBase64={setImageBase64}
                  barSubLocation={barSubLocation}
                  setbarSubLocation={setbarSubLocation}
                  onSubmit={handleSubmit}
                  itemTypes={itemTypes}
                />
              </>
            ) : null}
          </ScrollView>
        </>
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.screenbackgroundcolor },
  scrollView: { flex: 1, paddingHorizontal: adjust(16) },
  scanButtonContainer: { marginTop: adjust(16), marginBottom: adjust(24) },
  scanButton: {
    backgroundColor: COLORS.mainButtonscolor,
    paddingVertical: adjust(16),
    borderRadius: adjust(25),
    alignItems: 'center',
  },
  cameraContainer: { flex: 1, backgroundColor: 'black' },
  cameraHeader: {
    flexDirection: 'row',
    justifyContent: 'center',
    padding: adjust(12),
    backgroundColor: 'rgba(0,0,0,0.7)',
  },
});

export default AddInventoryScreen;

import React, { useState, useRef } from 'react';
import { View, TextInput, StyleSheet, TouchableOpacity, Image, Modal } from 'react-native';
import { Camera, useCameraDevice } from 'react-native-vision-camera';
import MyText from '../../../components/Mytext';
import { COLORS } from '../../../Constant/Colors';
import adjust from '../../../hooks/adjust';
import ImageCropPicker from 'react-native-image-crop-picker';
import { showToast } from '../../../utils/show-toast';
import { compressImage } from '../../../utils/ImageResizer';
import DropDown from '../../../components/DropDown';

export type InventoryFormProps = {
  scannedBarcode: string;
  itemName: string; setItemName: (v: string) => void;
  type: string; setType: (v: string) => void;
  volume: string; setVolume: (v: string) => void;
  fillLevel: string; setFillLevel: (v: string) => void;
  openedDate: string; setOpenedDate: (v: string) => void;
  lastUpdated: string;
  numberOfBottles: string; setNumberOfBottles: (v: string) => void;
  imageBase64: string | null;
  barSubLocation: any;
  setImageBase64: (v: string | null) => void;
  setbarSubLocation: (v: string | null) => void;
  onSubmit: () => void;
  itemTypes: { label: string; value: string }[];
};

const InventoryForm: React.FC<InventoryFormProps> = (props) => {
  const [cameraVisible, setCameraVisible] = useState(false);
  const cameraRef = useRef<Camera>(null);
  const device = useCameraDevice('back');

  console.log(props.itemTypes)

  const openCamera = async () => {
    try {
      const permission = await Camera.requestCameraPermission();
      if (permission !== 'granted') {
        return showToast('Permission Denied', 'Camera access is required to capture an image.');
      }
      if (!device) {
        return showToast('No camera device available.');
      }
      setCameraVisible(true);
    } catch (err) {
      console.error('Camera permission error:', err);
      showToast('Unable to access camera.');
    }
  };

  const capturePhoto = async () => {
    if (!cameraRef.current) return;

    try {
      const photo = await cameraRef.current.takePhoto({ flash: 'off' });

      const cropped = await ImageCropPicker.openCropper({
        path: `file://${photo.path}`,
        width: 800,
        height: 800,
        cropping: true,
        cropperCircleOverlay: false,
        compressImageQuality: 0.9,
        mediaType: 'photo',
      });

      const compressedBase64 = await compressImage(cropped.path, 500);
      props.setImageBase64(compressedBase64);
      setCameraVisible(false);
      showToast('Photo captured and cropped successfully.');
    } catch (err) {
      console.error('Error capturing or cropping photo:', err);
      showToast('Something went wrong while capturing or cropping image.');
    }
  };

  if (!props.scannedBarcode) return null;

  return (
    <View style={styles.form}>
      <View style={styles.inputGroup}>
        <MyText h6 color={COLORS.textcolor} style={styles.label}>Item Image</MyText>

        {props.imageBase64 ? (
          <TouchableOpacity onPress={openCamera}>
            <Image source={{ uri: props.imageBase64 }} style={styles.imagePreview} />
          </TouchableOpacity>
        ) : (
          <TouchableOpacity style={styles.imagePlaceholder} onPress={openCamera}>
            <MyText color={COLORS.gray}>📷 Tap to capture image</MyText>
          </TouchableOpacity>
        )}
      </View>


      <Input label="Item Name *" value={props.itemName} onChangeText={props.setItemName} placeholder="Enter item name" />

      <MyText h6 color={COLORS.textcolor} style={styles.labels}>Select Category *</MyText>
      <DropDown
        data={props.itemTypes}
        placeholder="select item type"
        label={"selected Category"}
        onSelect={(value) => props.setType(value)}
      />

      <View style={styles.row}>
        <Input half label="Volume" value={props.volume} onChangeText={props.setVolume} placeholder="e.g., 500ml" keyboardType="numeric" />
        <Input half label="Fill Level" value={props.fillLevel}
          onChangeText={(text: any) => {

            const numericValue = text.replace(/[^0-9]/g, '');

            if (Number(numericValue) > 100) {
              props.setFillLevel('100');
            } else {
              props.setFillLevel(numericValue);
            }
          }}
          placeholder="e.g., 100%"
          keyboardType="numeric" />
      </View>

      <Input label="Opened Date" value={props.openedDate} onChangeText={props.setOpenedDate} placeholder="YYYY-MM-DD" />
      <Input label="Last Updated" value={props.lastUpdated} editable={false} placeholder="Auto-filled on submit" />
      <Input label="Number of bottles" value={props.numberOfBottles} onChangeText={props.setNumberOfBottles} placeholder="Enter quantity" keyboardType="numeric" />
      <Input label="Bar Sub Location" value={props.barSubLocation} onChangeText={props.setbarSubLocation} placeholder="Enter barSubLocation" />

      {/* ✅ Submit Button */}
      <View style={styles.actions}>
        <TouchableOpacity style={styles.submitBtn} onPress={props.onSubmit}>
          <MyText h5 bold color={COLORS.white}>Submit</MyText>
        </TouchableOpacity>
      </View>

      {/* 📷 Camera Modal */}
      <Modal visible={cameraVisible} animationType="fade" transparent>
        <View style={styles.cameraModalContainer}>
          {device ? (
            <>
              <Camera
                ref={cameraRef}
                style={styles.cameraView}
                device={device}
                isActive={cameraVisible}
                photo
              />

              <TouchableOpacity style={styles.closeBtn} onPress={() => setCameraVisible(false)}>
                <MyText bold color={COLORS.white}>✕</MyText>
              </TouchableOpacity>

              <TouchableOpacity style={styles.captureWrapper} onPress={capturePhoto}>
                <View style={styles.captureOuter}>
                  <View style={styles.captureInner}>
                    <Image
                      source={require('../../../Assets/cameraicon.png')}
                      style={styles.cameraIcon}
                    />
                  </View>
                </View>
              </TouchableOpacity>
            </>
          ) : (
            <View style={styles.center}>
              <MyText color={COLORS.textcolor}>Loading Camera...</MyText>
            </View>
          )}
        </View>
      </Modal>
    </View>
  );
};

const Input = ({ label, half, ...props }: any) => (
  <View style={[styles.inputGroup, half && styles.half]}>
    <MyText h6 color={COLORS.textcolor} style={styles.label}>{label}</MyText>
    <TextInput {...props} style={styles.input} placeholderTextColor={COLORS.gray} />
  </View>
);

const styles = StyleSheet.create({
  form: { gap: adjust(16), marginBottom: adjust(32), marginTop: adjust(10) },
  inputGroup: { gap: adjust(6) },
  label: { marginBottom: adjust(4) },
  labels: { marginBottom: adjust(1) },
  input: {
    borderWidth: 1,
    borderColor: COLORS.mainButtonscolor,
    borderRadius: adjust(8),
    paddingHorizontal: adjust(12),
    paddingVertical: adjust(12),
    fontSize: adjust(14),
    backgroundColor: COLORS.white,
  },
  imagePlaceholder: {
    borderWidth: 1,
    borderColor: COLORS.mainButtonscolor,
    borderRadius: adjust(8),
    height: adjust(150),
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.white,
  },
  imagePreview: {
    width: '100%',
    height: adjust(150),
    borderRadius: adjust(8),
  },
  row: { flexDirection: 'row', gap: adjust(12) },
  half: { flex: 1 },
  actions: { flexDirection: 'row', marginTop: adjust(16), marginBottom: adjust(24) },
  submitBtn: {
    flex: 1,
    backgroundColor: COLORS.mainButtonscolor,
    borderRadius: adjust(25),
    paddingVertical: adjust(16),
    alignItems: 'center',
    justifyContent: 'center',
  },
  cameraModalContainer: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.95)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  cameraView: {
    width: '95%',
    height: '80%',
    borderRadius: adjust(16),
    overflow: 'hidden',
  },
  closeBtn: {
    position: 'absolute',
    top: adjust(50),
    right: adjust(30),
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    borderRadius: adjust(25),
    width: adjust(40),
    height: adjust(40),
    justifyContent: 'center',
    alignItems: 'center',
  },
  captureWrapper: {
    position: 'absolute',
    bottom: adjust(60),
    alignSelf: 'center',
  },
  captureOuter: {
    width: adjust(52),
    height: adjust(52),
    borderRadius: adjust(41),
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  captureInner: {
    width: adjust(34),
    height: adjust(34),
    borderRadius: adjust(32),
    backgroundColor: '#d3d3d3',
    justifyContent: 'center',
    alignItems: 'center',
  },
  cameraIcon: {
    width: adjust(20),
    height: adjust(20),
    tintColor: '#333',
  },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
});

export default InventoryForm;

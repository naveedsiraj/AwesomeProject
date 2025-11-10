import React, { useCallback, useEffect, useRef, useMemo } from 'react';
import { View, Pressable, StyleSheet } from 'react-native';
import { Camera, useCameraDevice, useCameraFormat } from 'react-native-vision-camera';
import { useBarcodeScanner } from '@mgcrea/vision-camera-barcode-scanner';
import Sound from 'react-native-sound';
import MyText from '../../../components/Mytext';
import { COLORS } from '../../../Constant/Colors';
import adjust from '../../../hooks/adjust';
import { Worklets } from 'react-native-worklets-core';

export type CameraScannerProps = {
  visible: boolean;
  onDetected: (value: string, scanTime?: number) => void;
  onCancel: () => void;
};

const CameraScanner: React.FC<CameraScannerProps> = ({ visible, onDetected, onCancel }) => {
  const device = useCameraDevice('back');
  const soundRef = useRef<Sound | null>(null);
  const startTimeRef = useRef<number | null>(null);
  const lastScannedRef = useRef<string>('');
  const hasScannedRef = useRef(false);

  useEffect(() => {
    Sound.setCategory('Playback');
    const sound = new Sound('scansound.mp3', Sound.MAIN_BUNDLE, (error) => {
      if (error) {
        console.warn('❌ Failed to load sound:', error);
        return;
      }
      console.log('✅ Sound loaded successfully');
    });
    soundRef.current = sound;

    return () => {
      if (soundRef.current) {
        soundRef.current.release();
        soundRef.current = null;
      }
    };
  }, []);

  const playScanSound = useCallback(() => {
    if (soundRef.current) {
      soundRef.current.stop(() => {
        soundRef.current?.play((success) => {
          if (!success) {
            console.warn('⚠️ Sound playback failed');
          }
        });
      });
    }
  }, []);


  // When a barcode is detected
  const handleBarcodeDetected = useCallback(
    (value: string) => {
      if (lastScannedRef.current === value) {
        return;
      }

      console.log('✅ Barcode detected:', value);

      hasScannedRef.current = true;
      lastScannedRef.current = value;
      playScanSound();
      onDetected(value);
    },
    [onDetected, playScanSound]
  );

  // Create JSI-bridged callback for worklet
  const handleBarcodeDetectedJS = useMemo(
    () => Worklets.createRunOnJS(handleBarcodeDetected),
    [handleBarcodeDetected]
  );

  // Barcode scanner configuration
  const { props: cameraProps, highlights } = useBarcodeScanner({
    fps: 5,
    barcodeTypes: [
      'qr',
      'ean-13',
      'ean-8',
      'code-128',
      'code-39',
      'code-93',
      'upc-a',
      'upc-e',
      'itf',
      'codabar',
    ],
    onBarcodeScanned: (barcodes) => {
      'worklet';
      if (barcodes.length > 0) {
        const barcode: any = barcodes[0];
        const value = barcode.value || barcode.rawValue;

        if (value) {
          handleBarcodeDetectedJS(value || 'unknown');
        }
      }
    },
  });

  const format = useCameraFormat(device, [
    { videoResolution: { width: 1920, height: 1080 } },
  ]);

  // Setup barcode scanner hook


  if (!visible || !device) return null;

  return (
    <View style={styles.container}>
      <Pressable style={styles.flex} onPress={onCancel}>
        <Camera
          style={styles.flex}
          device={device}
          isActive={visible}
          format={format}
          {...cameraProps}

        />
      </Pressable>

      <View style={styles.overlay} pointerEvents="box-none">
        <View style={styles.scanBox} />
        <MyText h5 color={COLORS.white} style={styles.hint}>
          Align barcode within the frame
        </MyText>
        <MyText h6 color={COLORS.white} style={styles.subHint}>
          Tap anywhere to cancel
        </MyText>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: 'black' },
  flex: { flex: 1 },
  overlay: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: adjust(16),
  },
  scanBox: {
    width: adjust(250),
    height: adjust(250),
    borderColor: COLORS.mainButtonscolor,
    borderWidth: 2,
  },
  hint: { marginTop: adjust(20), textAlign: 'center' },
  subHint: { marginTop: adjust(8), textAlign: 'center', opacity: 0.85 },
});

export default CameraScanner;

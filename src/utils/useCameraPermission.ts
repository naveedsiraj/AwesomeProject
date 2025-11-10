import { useCallback, useEffect, useState } from 'react';
import { Platform, PermissionsAndroid, Alert, Linking } from 'react-native';
import { Camera, type CameraPermissionStatus } from 'react-native-vision-camera';

type PermissionState = 'unknown' | 'authorized' | 'denied' | 'restricted' | 'limited';

/**
 * Normalize permission status so iOS 'granted' becomes 'authorized'
 */
const normalizeStatus = (status: string): PermissionState => {
  if (status === 'granted') return 'authorized';
  return status as PermissionState;
};

export function useCameraPermission() {
  const [status, setStatus] = useState<PermissionState>('unknown');

  /**
   * Check current camera permission status
   */
  const check = useCallback(async (): Promise<PermissionState> => {
    if (Platform.OS === 'android') {
      const hasPermission = await PermissionsAndroid.check(PermissionsAndroid.PERMISSIONS.CAMERA);
      const normalizedStatus = hasPermission ? 'authorized' : 'denied';
      setStatus(normalizedStatus);
      return normalizedStatus;
    }

    const iosStatus = normalizeStatus(await Camera.getCameraPermissionStatus());
    setStatus(iosStatus);
    return iosStatus;
  }, []);

  /**
   * Request camera permission if not granted
   */
  const request = useCallback(async (): Promise<PermissionState> => {
    if (Platform.OS === 'android') {
      const result = await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.CAMERA,
        {
          title: 'Camera Permission',
          message: 'This app needs access to your camera to scan barcodes.',
          buttonNeutral: 'Ask Me Later',
          buttonNegative: 'Cancel',
          buttonPositive: 'OK',
        }
      );

      const isGranted = result === PermissionsAndroid.RESULTS.GRANTED;
      const newStatus: PermissionState = isGranted ? 'authorized' : 'denied';
      setStatus(newStatus);

      if (!isGranted) {
        Alert.alert(
          'Permission Denied',
          'Camera permission is required to scan barcodes. Please enable it in Settings.',
          [
            { text: 'Cancel', style: 'cancel' },
            {
              text: 'Open Settings',
              onPress: () => Linking.openSettings().catch(() => {
                Alert.alert('Error', 'Unable to open Settings.');
              }),
            },
          ]
        );
      }

      return newStatus;
    }

    // For iOS
    const iosStatus = normalizeStatus(await Camera.requestCameraPermission());
    setStatus(iosStatus);

    if (iosStatus === 'denied' || iosStatus === 'restricted') {
      Alert.alert(
        'Permission Denied',
        'Camera permission is required to scan barcodes. Please enable it in Settings > Privacy & Security > Camera.',
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Open Settings',
            onPress: () => Linking.openSettings().catch(() => {
              Alert.alert('Error', 'Unable to open Settings.');
            }),
          },
        ]
      );
    }

    return iosStatus;
  }, []);

  useEffect(() => {
    check();
  }, [check]);

  return {
    status,
    isAuthorized: status === 'authorized',
    isDenied: status === 'denied',
    check,
    request,
  } as const;
}

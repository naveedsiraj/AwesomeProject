import React, { useState, useCallback, useMemo, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import { Camera, useCameraDevice, useCameraFormat } from 'react-native-vision-camera';
import { useBarcodeScanner, CameraHighlights } from '@mgcrea/vision-camera-barcode-scanner';
import { Worklets } from 'react-native-worklets-core';
import { useCameraPermission } from './utils/useCameraPermission';
import Sound from 'react-native-sound';

export default function BarcodeScannerScreen() {
    const device = useCameraDevice('back');
    const { check, request, isAuthorized } = useCameraPermission();

    const [cameraActive, setCameraActive] = useState(false);
    const [scannedValue, setScannedValue] = useState<string>('');
    const [barcodeType, setBarcodeType] = useState<string>('');
    const soundRef = useRef<Sound | null>(null);
    const lastScannedRef = useRef<string>('');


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

    const handleBarcodeDetected = useCallback((value: string, type: string) => {
        if (lastScannedRef.current === value) {
            return;
        }

        console.log('✅ Barcode detected:', value);
        console.log('📱 Type:', type);

        lastScannedRef.current = value;
        playScanSound();

        setScannedValue(value);
        setBarcodeType(type);
        setCameraActive(false);
    }, [playScanSound]);


    const handleBarcodeDetectedJS = useMemo(
        () => Worklets.createRunOnJS(handleBarcodeDetected),
        [handleBarcodeDetected]
    );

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
                    handleBarcodeDetectedJS(value, barcode.type || 'unknown');
                }
            }
        },
    });

    const format = useCameraFormat(device, [
        { videoResolution: { width: 1920, height: 1080 } },
    ]);

    const handleOpenCamera = async () => {
        const currentStatus = await check();

        if (currentStatus !== 'authorized') {
            const newStatus = await request();
            if (newStatus !== 'authorized') {
                Alert.alert('Permission Denied', 'Camera access is required to scan barcodes.');
                return;
            }
        }

        setScannedValue('');
        setBarcodeType('');
        lastScannedRef.current = '';
        setCameraActive(true);
    };

    const handleCloseCamera = () => {
        setCameraActive(false);
    };

    if (!device) {
        return (
            <View style={styles.center}>
                <Text style={styles.loadingText}>Loading camera...</Text>
            </View>
        );
    }

    return (
        <View style={styles.container}>
            {cameraActive && isAuthorized ? (
                <View style={styles.cameraContainer}>
                    <Camera
                        style={StyleSheet.absoluteFill}
                        device={device}
                        isActive={cameraActive}
                        format={format}
                        {...cameraProps}
                    />

                    <CameraHighlights highlights={highlights} color="#00FF00" />

                    <View style={styles.overlay}>
                        <View style={styles.scanFrame} />
                        <Text style={styles.scanningText}>Point camera at barcode</Text>
                        <TouchableOpacity style={styles.closeBtn} onPress={handleCloseCamera}>
                            <Text style={styles.btnText}>Close</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            ) : (
                <View style={styles.content}>
                    <Text style={styles.title}>Barcode Scanner</Text>

                    <View style={styles.resultBox}>
                        <Text style={styles.sectionTitle}>Scanned Result</Text>

                        {scannedValue ? (
                            <>
                                <View style={styles.typeBox}>
                                    <Text style={styles.label}>Type:</Text>
                                    <Text style={styles.typeValue}>{barcodeType}</Text>
                                </View>

                                <View style={styles.valueBox}>
                                    <Text style={styles.label}>Value:</Text>
                                    <Text style={styles.value} selectable>
                                        {scannedValue}
                                    </Text>
                                </View>
                            </>
                        ) : (
                            <Text style={styles.noData}>No barcode scanned yet</Text>
                        )}
                    </View>

                    <TouchableOpacity style={styles.scanBtn} onPress={handleOpenCamera}>
                        <Text style={styles.btnText}>
                            {scannedValue ? '🔄 Scan Again' : '📷 Start Scanning'}
                        </Text>
                    </TouchableOpacity>
                </View>
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#000',
    },
    center: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#000',
    },
    loadingText: {
        color: '#fff',
        fontSize: 16,
    },
    content: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: 20,
        backgroundColor: '#F5F5F5',
    },
    cameraContainer: {
        flex: 1,
    },
    overlay: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        justifyContent: 'center',
        alignItems: 'center',
    },
    scanFrame: {
        width: 250,
        height: 250,
        borderWidth: 3,
        borderColor: '#00FF00',
        borderRadius: 12,
        backgroundColor: 'transparent',
    },
    scanningText: {
        color: '#fff',
        fontSize: 18,
        fontWeight: '600',
        marginTop: 30,
        backgroundColor: 'rgba(0,0,0,0.7)',
        paddingHorizontal: 20,
        paddingVertical: 10,
        borderRadius: 8,
    },
    closeBtn: {
        position: 'absolute',
        bottom: 40,
        backgroundColor: '#FF3B30',
        paddingVertical: 12,
        paddingHorizontal: 30,
        borderRadius: 25,
    },
    title: {
        fontSize: 28,
        fontWeight: '700',
        marginBottom: 30,
        color: '#333',
    },
    resultBox: {
        backgroundColor: '#fff',
        padding: 24,
        borderRadius: 16,
        width: '100%',
        marginBottom: 30,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
        elevation: 4,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: '700',
        color: '#333',
        marginBottom: 20,
        textAlign: 'center',
    },
    typeBox: {
        backgroundColor: '#E3F2FD',
        padding: 12,
        borderRadius: 8,
        marginBottom: 16,
    },
    valueBox: {
        backgroundColor: '#F5F5F5',
        padding: 12,
        borderRadius: 8,
    },
    label: {
        fontSize: 14,
        color: '#666',
        fontWeight: '600',
        marginBottom: 6,
    },
    typeValue: {
        fontSize: 16,
        color: '#0D47A1',
        fontWeight: '700',
    },
    value: {
        fontSize: 16,
        color: '#000',
        fontWeight: '600',
        lineHeight: 24,
    },
    noData: {
        fontSize: 16,
        color: '#999',
        fontStyle: 'italic',
        textAlign: 'center',
        paddingVertical: 20,
    },
    scanBtn: {
        backgroundColor: '#007AFF',
        paddingVertical: 16,
        paddingHorizontal: 40,
        borderRadius: 12,
        shadowColor: '#007AFF',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 4,
    },
    btnText: {
        color: '#fff',
        fontWeight: '700',
        fontSize: 18,
    },
});
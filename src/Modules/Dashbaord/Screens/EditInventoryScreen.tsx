import React, { useState } from 'react';
import { View, ScrollView, StyleSheet, TextInput, TouchableOpacity, Image, Dimensions, PixelRatio } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import MyText from '../../../components/Mytext';
import { COLORS } from '../../../Constant/Colors';
import { showToast } from '../../../utils/show-toast';
import adjust from '../../../hooks/adjust';
import axios from 'axios';
import { Services } from '../../../Constant/Services';
import CustomLoader from '../../../components/CustomLoader';
import { IMAGES_PATH } from '../../../Constant/ImagesPath';
import Header from '../../../components/Header';
import Progressbar from '../../../components/Progressbar';

const InputField: React.FC<any> = ({
    label,
    value,
    onChangeText,
    editable = true,
    multiline = false,
    keyboardType = 'default'
}) => {
    return (
        <>
            <MyText h6 bold color={COLORS.gray} style={styles.label}>
                {label}
            </MyText>
            <TextInput
                style={[
                    styles.input,
                    multiline && styles.multilineInput,
                    !editable && styles.disabledInput
                ]}
                value={value}
                onChangeText={onChangeText}
                editable={editable}
                multiline={multiline}
                numberOfLines={multiline ? 3 : 1}
                placeholderTextColor={COLORS.gray}
                keyboardType={keyboardType}
            />
        </>
    );
};

const EditInventoryScreen = () => {
    const route = useRoute();
    const { item }: any = route.params || {};
    const [loading, setloading] = useState<boolean>(false);
    const { goBack } = useNavigation()



    const [formData, setFormData] = useState<any>({
        itemId: item?.itemId,
        itemName: item?.itemName,
        volume: item?.volume,
        fillLevel: item?.fillLevel,
        quantity: item?.quantity,
        locationId: item?.locationId,
        userId: item?.userId,
        handledBy: item?.handledBy,
        handledAt: item?.handledAt,
        barcode: item?.barcode,
        barcodeImage: item?.barcodeImage,
        imageUrl: item?.imageUrl,
        category: item?.category || 'Whisky',
        createdAt: item?.createdAt || '',
        updatedAt: item?.updatedAt || '',
        barSubLocation: item?.barSubLocation || '',
    });

    console.log(formData.fillLevel)



    const updateField = (field: keyof FormData, value: string) => {
        setFormData(prev => ({ ...prev, [field]: value }));
    };

    const currentTime = new Date().toLocaleTimeString('en-US', {
        hour: 'numeric',
        minute: '2-digit',
        hour12: true
    });

    const getStatusIcon = (fillPercentage: number) => {
        if (fillPercentage >= 50) return IMAGES_PATH.GREENCIRCLE;
        if (fillPercentage >= 21) return IMAGES_PATH.YELLOWCIRCLE;
        return IMAGES_PATH.REDCIRCLE;
    };

    const getImageSource = () => {
        if (!formData.imageUrl) return null;
        if (formData.imageUrl.startsWith('data:image')) {
            return { uri: formData.imageUrl };
        }
        if (formData.imageUrl.length > 100 && !formData.imageUrl.startsWith('http')) {
            return { uri: `data:image/jpeg;base64,${formData.imageUrl}` };
        }
        return { uri: formData.imageUrl };
    };

    const validateForm = (): boolean => {
        if (!formData.volume || parseFloat(formData.volume) <= 0) {
            showToast('Valid volume is required');
            return false;
        }
        if (!formData.fillLevel || parseFloat(formData.fillLevel) < 0 || parseFloat(formData.fillLevel) > 100) {
            showToast('Fill level must be between 0 and 100');
            return false;
        }

        return true;
    };

    const handleSave = async () => {
        if (!validateForm()) return;

        const now = new Date().toISOString();
        const updatedData = {
            ...formData,
            handledAt: now,
            updatedAt: now
        };

        console.log(updatedData)

        setloading(true);

        try {
            const res = await axios.post(Services.UPDATE_INVENTORY_ITEM, updatedData);

            console.log('res', res)

            const isSuccess =
                res.status === 200 &&
                res.data?.data === 1 &&
                res.data?.message?.messageTypeId === 'Success';

            if (isSuccess) {
                showToast('Inventory updated successfully!');
                goBack()
            } else {
                const messageText =
                    res.data?.message?.text || 'Failed to update inventory!';
                showToast(messageText);
            }
        } catch (error) {
            console.error('Error updating inventory:', error);
            showToast('Something went wrong!');
            setloading(false);
        } finally {
            setloading(false);
        }
    };


    const imageSource = getImageSource();
    return (
        <View style={styles.container}>
            <Header title={''} onPress={() => goBack()} iconSource={IMAGES_PATH.BackIcon} />
            <ScrollView
                style={styles.scrollView}
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
            >
                {/* Header Card */}
                <View style={styles.headerCard}>
                    <MyText h4 bold color={COLORS.textcolor}>
                        {formData.itemName}
                    </MyText>
                    <MyText p color={COLORS.gray} style={styles.subtitle}>
                        {formData.fillLevel}ml
                    </MyText>
                    <View style={styles.categoryBadge}>
                        <MyText p bold color={COLORS.mainButtonscolor}>
                            {formData.category}
                        </MyText>
                    </View>
                </View>

                {/* Bottle Visual */}
                <View style={styles.bottleContainer}>
                    {imageSource ? (
                        <Image source={imageSource} style={styles.bottleImage} />
                    ) : (
                        <View style={styles.bottlePlaceholder}>
                            <MyText h3 color={COLORS.gray}>No Image</MyText>
                        </View>
                    )}

                    {/* Progress Bar */}
                    <View style={{ alignItems: 'center', justifyContent: 'center' }}>
                        <Progressbar value={formData.fillLevel} size={120} />
                    </View>
                </View>




                {/* Total Volume Input */}
                <InputField
                    label="Total Volume (ml) *"
                    value={formData.volume}
                    onChangeText={(text: any) => updateField('volume', text.replace(/[^\d.]/g, ''))}
                    keyboardType="numeric"
                />

                {/* Fill Level Input */}
                <InputField
                    label="Fill Level (%) *"
                    value={formData.fillLevel}
                    onChangeText={(text: any) => updateField('fillLevel', text.replace(/[^\d.]/g, ''))}
                    keyboardType="numeric"
                />


                {/* Time & Status Display */}
                <View style={styles.timeStatusContainer}>
                    <View style={styles.timeItem}>
                        <MyText p color={COLORS.textcolor}>
                            Today {currentTime}
                        </MyText>
                    </View>
                    <View style={styles.statusItem}>

                        <MyText p color={COLORS.textcolor}>Status</MyText>
                        <Image
                            source={getStatusIcon(item.fillLevel)}
                            resizeMode="contain"
                            style={styles.statusIcon}
                        />
                    </View>
                </View>

                {/* Save Button */}
                <TouchableOpacity style={styles.saveButton} onPress={handleSave} activeOpacity={0.8}>
                    <MyText h4 bold color={COLORS.white}>
                        {loading ? "updating..." : "  Save Update"}
                    </MyText>
                </TouchableOpacity>

                <View style={styles.bottomSpacer} />
            </ScrollView>
        </View>
    );
};


const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.screenbackgroundcolor,
    },
    scrollView: {
        flex: 1,
    },
    scrollContent: {
        padding: adjust(16),
    },
    headerCard: {
        backgroundColor: COLORS.white,
        borderRadius: adjust(12),
        padding: adjust(20),
        marginBottom: adjust(16),
        shadowColor: '#000',
    },
    subtitle: {
        marginTop: adjust(4),
    },
    categoryBadge: {
        alignSelf: 'flex-start',
        backgroundColor: '#f0e6ff',
        paddingHorizontal: adjust(12),
        paddingVertical: adjust(6),
        borderRadius: adjust(20),
        marginTop: adjust(12),
    },


    bottleContainer: {
        backgroundColor: COLORS.white,
        borderRadius: adjust(12),
        paddingVertical: adjust(16),
        marginBottom: adjust(16),
        alignItems: 'center',
        justifyContent: 'center',
        height: adjust(320),
        gap: adjust(20),
    },
    bottleImage: {
        width: adjust(150),
        height: adjust(280),
        borderRadius: adjust(8),
        resizeMode: 'contain',
    },
    bottlePlaceholder: {
        width: adjust(150),
        height: adjust(280),
        backgroundColor: '#e0e0e0',
        borderRadius: adjust(8),
        justifyContent: 'center',
        alignItems: 'center',
    },

    /** 📊 Right-Side Scale **/
    fillLevelScale: {
        position: 'absolute',
        right: adjust(10),
        top: adjust(20),
        bottom: adjust(20),
        justifyContent: 'space-between',
        alignItems: 'flex-end',
    },

    /** 🎯 Fill Indicator (Dynamic Position) **/
    fillIndicator: {
        position: 'absolute',
        right: adjust(60),
        flexDirection: 'column',
        alignItems: 'flex-end',
    },

    percentBadge: {
        backgroundColor: '#000',
        paddingHorizontal: adjust(8),
        paddingVertical: adjust(4),
        borderRadius: adjust(4),
        marginBottom: adjust(4),
    },
    mlBadge: {
        backgroundColor: '#f59e0b',
        paddingHorizontal: adjust(8),
        paddingVertical: adjust(4),
        borderRadius: adjust(4),
    },

    /** 📥 Input Fields **/
    inputContainer: {
        marginBottom: adjust(16),
        backgroundColor: COLORS.white,
        borderRadius: adjust(12),
        padding: adjust(16),
        shadowColor: '#000',
    },
    label: {
        marginBottom: adjust(8),
    },
    input: {
        borderWidth: 1,
        borderColor: '#e0e0e0',
        borderRadius: adjust(8),
        padding: adjust(12),
        fontSize: adjust(14),
        color: COLORS.textcolor,
        backgroundColor: COLORS.white,
        marginBottom: adjust(8),
    },
    multilineInput: {
        height: adjust(80),
        textAlignVertical: 'top',
    },
    disabledInput: {
        backgroundColor: '#f5f5f5',
        color: COLORS.gray,
    },

    /** 🕒 Time & Status Section **/
    timeStatusContainer: {
        backgroundColor: COLORS.white,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: adjust(16),
        borderRadius: adjust(12),
        marginBottom: adjust(16),
    },
    timeItem: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    statusItem: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: adjust(8)
    },
    saveButton: {
        backgroundColor: COLORS.mainButtonscolor,
        padding: adjust(12),
        borderRadius: adjust(12),
        alignItems: 'center',
        shadowColor: COLORS.mainButtonscolor,
    },
    bottomSpacer: {
        height: adjust(20),
    },
    statusIcon: {
        width: adjust(16),
        height: adjust(16),
    },
});


export default EditInventoryScreen;
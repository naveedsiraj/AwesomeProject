import axios from 'axios';
import React, { Children, useEffect, useState, useCallback } from 'react';

import {
    StyleSheet,
    View,
    ScrollView,
    TextInput,
    TouchableOpacity,
    SafeAreaView,
    Image,
} from 'react-native';
import MyText from '../../../components/Mytext';
import { COLORS } from '../../../Constant/Colors';
import adjust from '../../../hooks/adjust';
import Header from '../../../components/Header';
import { IMAGES_PATH } from '../../../Constant/ImagesPath';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import CustomLoader from '../../../components/CustomLoader';
import { showToast } from '../../../utils/show-toast';
import { Services } from '../../../Constant/Services';
import { useAuth } from '../../../context/AuthContext';
import { SCREEN_NAMES } from '../../../Constant/Screennames';
import DropDown from '../../../components/DropDown';


const InventoryCompleted = () => {
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedCategory, setSelectedCategory] = useState('');
    const [inventoryData, setInventoryData] = useState<any>([]);
    const [loading, setloading] = useState<boolean>(false);
    const { user, location } = useAuth();
    const [itemTypes, setItemTypes] = useState<{ label: string; value: string }[]>([]);

    const { navigate }: any = useNavigation()

    console.log("category", selectedCategory)

    console.log("userid completed inventory screen ", user?.userid)
    console.log("location. completed inventory screen ", location?.[0]?.id)



    const navigation = useNavigation();
    const goBack = () => navigation.goBack();

    const getItemType = async () => {
        try {
            setloading(true);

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
            setloading(false);
        }
    };

    useFocusEffect(
        useCallback(() => {
            fetchInventoryData();
            getItemType();
        }, [])
    );

    const fetchInventoryData = async () => {
        setloading(true);
        try {
            const response = await axios.post(Services.INVENTORY_FIND_BY_ID, {
                predicate: `WHERE "UserId" = '${user?.userid}' AND "LocationId" = '${location?.[0]?.id}' `,
            });

            if (response.data?.data) {
                setInventoryData(response.data.data);
                showToast('Inventory Loaded');
            } else {
                showToast('No inventory found');
            }
        } catch (error) {
            console.error('Error fetching inventory:', error);
            showToast('Failed to load inventory');
        } finally {
            setloading(false);
        }
    };

    const deleteItem = async (item: any) => {
        console.log("Deleting item:", item);
        setloading(true);
        try {
            const response = await axios.post(
                Services.DELETE_INVENTOY_ITEM,
                item,
                {
                    headers: {
                        "Content-Type": "application/json", // ✅ match Swagger
                    },
                }
            );

            if (response.data?.message?.messageTypeId === "Success") {
                showToast("Inventory deleted successfully!");
                await fetchInventoryData();
            } else {
                console.log("Delete API response:", response.data);
                showToast("Failed to delete inventory!");
            }
        } catch (error: any) {
            console.error("Error deleting inventory:", error?.response?.data || error);
            showToast("Something went wrong while deleting!");
        } finally {
            setloading(false);
        }
    };

    const filterInventoryByCategory = (data: any[]) => {
        if (!selectedCategory) {
            return data; // ✅ Show all if no category selected
        }

        return data.filter((item: any) =>
            item.categoryId === selectedCategory // ✅ Adjust the key name to match your API field (e.g. item.itemTypeId)
        );
    };

    const getFilteredInventory = () => {
        let filtered = inventoryData;

        // 1️⃣ Apply category filter
        filtered = filterInventoryByCategory(filtered);

        // 2️⃣ Apply search filter
        if (searchQuery.trim()) {
            const query = searchQuery.trim().toLowerCase();
            filtered = filtered.filter((item: any) =>
                item.fullName?.toLowerCase().startsWith(query)
            );
        }

        return filtered;
    };


    const filteredData = getFilteredInventory();



    const getStatusIcon = (fillPercentage: number) => {
        if (fillPercentage >= 50) return IMAGES_PATH.GREENCIRCLE;
        if (fillPercentage >= 21) return IMAGES_PATH.YELLOWCIRCLE;
        return IMAGES_PATH.REDCIRCLE;
    };


    if (loading) {
        return <CustomLoader visible={loading} />
    }


    return (
        <SafeAreaView style={styles.container}>
            <Header
                title="Completed Inventory Today"
                onPress={goBack}
                iconSource={IMAGES_PATH.BackIcon}
                subtitle="8 Inventories Completed"
            />

            {/* Search Bar */}
            <View style={styles.searchContainer}>
                <TextInput
                    style={styles.searchInput}
                    placeholder="Search..."
                    value={searchQuery}
                    onChangeText={setSearchQuery}
                />
                <Image source={IMAGES_PATH.SEARCH} resizeMode="contain" style={styles.searchIcon} />
            </View>


            <View style={{ marginVertical: adjust(12) }}>
                <DropDown
                    data={itemTypes}
                    placeholder='Selected Category'
                    label={"Category"}
                    onSelect={(value: any) => setSelectedCategory(value)}
                />
            </View>




            <View style={styles.legendContainer}>
                <View style={styles.legendItem}>
                    <Image source={IMAGES_PATH.GREENCIRCLE} resizeMode="contain" style={styles.legendDot} />
                    <MyText p color={COLORS.gray}>if inventory is 50% or more.</MyText>
                </View>
                <View style={styles.legendItem}>
                    <Image source={IMAGES_PATH.YELLOWCIRCLE} resizeMode="contain" style={styles.legendDot} />
                    <MyText p color={COLORS.gray}>if inventory is between 21% and 49%.</MyText>
                </View>
                <View style={styles.legendItem}>
                    <Image source={IMAGES_PATH.REDCIRCLE} resizeMode="contain" style={styles.legendDot} />
                    <MyText p color={COLORS.gray}>if inventory is below 20%.</MyText>
                </View>
            </View>

            {/* Inventory List */}
            <ScrollView style={styles.inventoryList} showsVerticalScrollIndicator={false}>
                {filteredData.map((item: any) => (
                    <View key={item.itemId
                    } style={styles.inventoryCard}>
                        <View style={styles.cardHeader}>
                            <View style={styles.cardTitleRow}>
                                <MyText h5 bold>{item.itemName}</MyText>
                                <Image
                                    source={getStatusIcon(item.fillLevel)}
                                    resizeMode="contain"
                                    style={styles.statusIcon}
                                />
                            </View>

                            <View style={{ gap: adjust(8), flexDirection: "row" }}>
                                <TouchableOpacity style={styles.editButton} onPress={() => navigate(SCREEN_NAMES.EDITINVENTORY_SCREEN, { item })}>
                                    <Image source={IMAGES_PATH.EDIT} style={styles.editIcon} />
                                </TouchableOpacity>
                                <TouchableOpacity style={styles.editButton} onPress={() => deleteItem(item)}>
                                    <Image source={IMAGES_PATH.DELETEACCOUNT} style={styles.editIcon} />
                                </TouchableOpacity>
                            </View>

                        </View>

                        {/* First Row: Volume + Location */}
                        <View style={styles.infoRowGroup}>
                            <View style={styles.infoRow}>
                                <Image source={IMAGES_PATH.MLICON} style={styles.infoIcon} resizeMode="contain" />
                                <MyText p color={COLORS.gray}>{item.fillLevel}</MyText>
                            </View>
                            <View style={styles.infoRow}>
                                <Image source={IMAGES_PATH.LOCATION} style={styles.infoIcon} resizeMode="contain" />
                                <MyText p color={COLORS.gray}>{item.barSubLocation}</MyText>
                            </View>
                        </View>

                        {/* Second Row: Time + Price */}
                        <View style={styles.infoRowGroup}>
                            <View style={styles.infoRow}>
                                <Image source={IMAGES_PATH.TIMEICON} style={styles.infoIcon} resizeMode="contain" />
                                <MyText p color={COLORS.gray}>{new Date(item.handledAt).toLocaleString()}</MyText>
                            </View>
                            <View style={styles.infoRow}>
                                <Image source={IMAGES_PATH.QUANTITYICON} style={styles.infoIcon} resizeMode="contain" />
                                <MyText p color={COLORS.gray}>{item.quantity}</MyText>
                            </View>
                        </View>
                    </View>
                ))}
            </ScrollView>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.screenbackgroundcolor,
        marginHorizontal: adjust(14)
    },
    searchContainer: {
        marginTop: adjust(15),
        marginBottom: adjust(10),
        backgroundColor: COLORS.white,
        borderRadius: adjust(10),
        borderWidth: 1,
        borderColor: '#E0E0E0',
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: adjust(15),
    },
    searchInput: {
        flex: 1,
        paddingVertical: adjust(12),
        fontSize: adjust(14),
        fontFamily: 'Poppins',
    },
    searchIcon: {
        width: adjust(18),
        height: adjust(18),
    },
    categoryContainer: {
        flexDirection: 'row',
        marginTop: adjust(10),
        width: '100%',
        marginBottom: adjust(20),
    },
    categoryButton: {
        paddingHorizontal: adjust(14),
        paddingVertical: adjust(10),
        borderRadius: adjust(8),
        backgroundColor: COLORS.white,
        marginRight: adjust(10),
        height: adjust(40),
    },
    categoryButtonActive: {
        backgroundColor: COLORS.backgroundcolor,
    },
    legendContainer: {
        marginBottom: adjust(15),
    },
    legendItem: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: adjust(8),
    },
    legendDot: {
        width: adjust(16),
        height: adjust(16),
        borderRadius: adjust(10),
        marginRight: adjust(10),
    },
    inventoryList: {
        flex: 1,
    },
    inventoryCard: {
        backgroundColor: COLORS.white,
        borderRadius: adjust(12),
        padding: adjust(15),
        marginBottom: adjust(15),
        borderWidth: 1,
        borderColor: '#E0E0E0',
    },
    cardHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: adjust(12),
    },
    cardTitleRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: adjust(10),
    },
    editButton: {
        padding: adjust(5),
    },
    infoRowGroup: {
        justifyContent: 'space-between',
        marginBottom: adjust(8),
        gap: adjust(10)
    },
    infoRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: adjust(10),
    },
    infoIcon: {
        width: adjust(14),
        height: adjust(14),
    },
    statusIcon: {
        width: adjust(16),
        height: adjust(16),
    },
    editIcon: {
        width: adjust(16),
        height: adjust(16),
    },
});

export default InventoryCompleted;

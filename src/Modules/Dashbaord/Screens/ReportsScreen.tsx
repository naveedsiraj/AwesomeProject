import React from 'react';
import { View, TouchableOpacity, StyleSheet, Image } from 'react-native';
import MyText from '../../../components/Mytext';
import adjust from '../../../hooks/adjust';
import { COLORS } from '../../../Constant/Colors';
import { IMAGES_PATH } from '../../../Constant/ImagesPath';
import Header from '../../../components/Header';
import { useNavigation } from '@react-navigation/native';

const LowStockAlertScreen = () => {
    const navigation = useNavigation();

    return (
        <View style={styles.container}>
            {/* Header */}
            <Header
                title="Reports"
                iconSource={IMAGES_PATH.BackIcon}
                onPress={() => navigation.goBack()}
            />

            {/* Cards Section */}
            <View style={styles.cardContainer}>
                {/* Inventory Report */}
                <TouchableOpacity style={[styles.card, styles.largeCard]}>
                    <Image
                        source={IMAGES_PATH.INVENTORYREPORTICON}
                        style={styles.icon}
                    />
                    <MyText h6 bold style={styles.cardText}>
                        Inventory Report
                    </MyText>
                </TouchableOpacity>

                {/* Order and Low Stock Reports */}
                <View style={styles.row}>
                    <TouchableOpacity style={styles.card}>
                        <Image
                            source={IMAGES_PATH.ORDERREPORTICON}
                            style={styles.icon}
                        />
                        <MyText h6 bold style={styles.cardText}>
                            Order Report
                        </MyText>
                    </TouchableOpacity>

                    <TouchableOpacity style={styles.card}>
                        <Image
                            source={IMAGES_PATH.LOWSTOCKREPORTICON}
                            style={styles.icon}
                        />
                        <MyText h6 bold style={styles.cardText}>
                            Low Stock Report
                        </MyText>
                    </TouchableOpacity>
                </View>
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.screenbackgroundcolor,

        paddingTop: adjust(10),
    },
    cardContainer: {
        alignItems: 'center',
        marginTop: adjust(10),
        paddingHorizontal: adjust(14),
    },
    row: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginTop: adjust(15),
        width: '100%',
    },
    card: {
        backgroundColor: COLORS.white,
        borderWidth: 1,
        borderColor: COLORS.gray, // subtle border for professional look
        borderRadius: adjust(12),
        paddingVertical: adjust(25),
        paddingHorizontal: adjust(25),
        width: '47%',
        alignItems: 'center',
        justifyContent: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.08,
        shadowRadius: 3,
        elevation: 2,
    },
    largeCard: {
        width: '100%',
        paddingVertical: adjust(35),
    },
    icon: {
        width: adjust(40),
        height: adjust(40),
        resizeMode: 'contain',
        tintColor: COLORS.mainButtonscolor,
    },
    cardText: {
        marginTop: adjust(10),
        color: COLORS.textcolor,
        textAlign: 'center',
    },
});

export default LowStockAlertScreen;

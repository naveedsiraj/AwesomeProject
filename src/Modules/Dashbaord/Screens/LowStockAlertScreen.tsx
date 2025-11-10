import React from 'react';
import { StyleSheet, View, ScrollView } from 'react-native';
import MyText from '../../../components/Mytext';
import Header from '../../../components/Header';
import { IMAGES_PATH } from '../../../Constant/ImagesPath';
import { useNavigation } from '@react-navigation/native';
import { COLORS } from '../../../Constant/Colors';
import adjust from '../../../hooks/adjust';

const stockData = [
    {
        name: "Jack Daniel's 750ml",
        remaining: "2 Bottles Left",
        minRequired: "5 Bottles",
        restocked: "July 20, 2025",
        note: "Top-selling whiskey. Reorder quickly.",
    },
    {
        name: "Absolut Vodka",
        remaining: "3 Bottles Left",
        minRequired: "6 Bottles",
        restocked: "July 15, 2025",
        note: "",
    },
    {
        name: "Johnnie Walker Black Label",
        remaining: "1 Bottles Left",
        minRequired: "4 Bottles",
        restocked: "July 18, 2025",
        note: "Premium Scotch. High demand.",
    },
    {
        name: "Pepsi Mixer (1L)",
        remaining: "5 Bottles Left",
        minRequired: "10 Bottles",
        restocked: "July 10, 2025",
        note: "Non-alcoholic mixer",
    },
    {
        name: "Grenadine Syrup",
        remaining: "1 Bottles Left",
        minRequired: "3 Bottles",
        restocked: "July 9, 2025",
        note: "Used in many cocktails",
    },
];

const LowStockAlertScreen = () => {
    const { goBack } = useNavigation();

    return (
        <View style={styles.container}>
            <Header
                title={'Low Stock Alerts'}
                iconSource={IMAGES_PATH.BackIcon}
                onPress={() => goBack()}
            />

            <ScrollView
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.scrollContent}
            >
                <MyText h6 bold color={COLORS.red} style={styles.alertText}>
                    5 Items Below Threshold
                </MyText>
                <MyText p color={COLORS.gray} style={styles.updatedText}>
                    Last updated: 2 mins ago
                </MyText>

                {stockData.map((item, index) => (
                    <View key={index} style={styles.card}>
                        <MyText h6 bold color={COLORS.textcolor} style={styles.itemName}>
                            {item.name}
                        </MyText>

                        <MyText p bold color={COLORS.red} style={styles.remaining}>
                            {item.remaining}
                        </MyText>

                        <MyText p color={COLORS.textcolor}>
                            Minimum Required: {item.minRequired}
                        </MyText>
                        <MyText p color={COLORS.textcolor}>
                            Last Restocked: {item.restocked}
                        </MyText>

                        {item.note ? (
                            <MyText p color={COLORS.gray} style={styles.note}>
                                {item.note}
                            </MyText>
                        ) : null}
                    </View>
                ))}
            </ScrollView>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.screenbackgroundcolor,
    },
    scrollContent: {
        paddingBottom: adjust(20),
        paddingHorizontal: adjust(16)
    },
    alertText: {
        marginTop: adjust(8),
    },
    updatedText: {
        marginBottom: adjust(16),
    },
    card: {
        backgroundColor: COLORS.white,
        borderRadius: adjust(10),
        padding: adjust(14),
        marginBottom: adjust(12),
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.1,
        shadowRadius: 2,
        elevation: 1,
    },
    itemName: {
        marginBottom: adjust(4),
    },
    remaining: {
        marginBottom: adjust(6),
    },
    note: {
        marginTop: adjust(4),
        fontStyle: 'italic',
    },
});

export default LowStockAlertScreen;

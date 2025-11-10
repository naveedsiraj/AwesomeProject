import React from 'react';
import { View, TextInput, TouchableOpacity, StyleSheet } from 'react-native';
import MyText from '../../../components/Mytext';
import adjust from '../../../hooks/adjust';
import { COLORS } from '../../../Constant/Colors';
import Header from '../../../components/Header';
import { IMAGES_PATH } from '../../../Constant/ImagesPath';
import { useNavigation } from '@react-navigation/native';

const NewOrderScreen = () => {
    const navigation = useNavigation();

    return (
        <View style={styles.container}>
            {/* Header */}
            <Header
                title="New Order"
                iconSource={IMAGES_PATH.BackIcon}
                onPress={() => navigation.goBack()}
            />

            {/* Order ID */}
            <View style={styles.fieldContainer}>
                <MyText p bold style={styles.label}>order Id</MyText>
                <TextInput
                    style={styles.input}
                    value="#ORD-1092"
                    editable={false}
                />
            </View>

            {/* Customer Name */}
            <View style={styles.fieldContainer}>
                <MyText p bold style={styles.label}>customer name</MyText>
                <TextInput
                    style={styles.input}
                    placeholder="Enter name"
                    placeholderTextColor={COLORS.gray}
                />
            </View>

            {/* Table Number */}
            <View style={styles.fieldContainer}>
                <MyText p bold style={styles.label}>customer table number</MyText>
                <TextInput
                    style={styles.input}
                    placeholder="Enter table number"
                    keyboardType="numeric"
                    placeholderTextColor={COLORS.gray}
                />
            </View>

            {/* Buttons */}
            <View style={styles.buttonRow}>
                <TouchableOpacity style={styles.cancelButton}>
                    <MyText bold style={styles.cancelText}>cancel</MyText>
                </TouchableOpacity>

                <TouchableOpacity style={styles.continueButton}>
                    <MyText bold style={styles.continueText}>continue</MyText>
                </TouchableOpacity>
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
    fieldContainer: {
        paddingHorizontal: adjust(12),
        marginTop: adjust(20),
    },
    label: {
        color: COLORS.textcolor,
        marginBottom: adjust(8),
    },
    input: {
        borderWidth: 1,
        borderColor: COLORS.mainButtonscolor,
        borderRadius: adjust(10),
        paddingVertical: adjust(10),
        paddingHorizontal: adjust(12),
        fontSize: adjust(14),
        backgroundColor: COLORS.white,
        color: COLORS.textcolor,
    },
    buttonRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginTop: adjust(40),
        paddingHorizontal: adjust(12),
    },
    cancelButton: {
        flex: 1,
        borderWidth: 1,
        borderColor: COLORS.red,
        borderRadius: adjust(10),
        paddingVertical: adjust(12),
        alignItems: 'center',
        marginRight: adjust(10),
        backgroundColor: COLORS.white,
    },
    continueButton: {
        flex: 1,
        backgroundColor: COLORS.mainButtonscolor,
        borderRadius: adjust(10),
        paddingVertical: adjust(12),
        alignItems: 'center',
        marginLeft: adjust(10),
    },
    cancelText: {
        color: COLORS.red,
    },
    continueText: {
        color: COLORS.white,
    },
});

export default NewOrderScreen;

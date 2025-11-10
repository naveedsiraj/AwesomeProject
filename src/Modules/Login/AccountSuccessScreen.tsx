import React from 'react';
import { StyleSheet, View, TouchableOpacity, Image } from 'react-native';
import MyText from '../../components/Mytext';
import { COLORS } from '../../Constant/Colors';
import adjust from '../../hooks/adjust';
import { IMAGES_PATH } from '../../Constant/ImagesPath';
import { CommonActions, useNavigation } from "@react-navigation/native";
import { SCREEN_NAMES } from '../../Constant/Screennames';
import { STACK_NAMES } from "../../Constant/Screennames";

const AccountsuccessScreen = () => {
    const navigation: any = useNavigation();

    const HandleLocationSelcction = () => {
        navigation.reset({
            index: 0,
            routes: [{ name: STACK_NAMES.AUTH_STACK }],
        })
    }

    return (
        <View style={styles.container}>
            <View style={styles.successContainer}>
                <Image
                    source={IMAGES_PATH.checkmark}
                    style={styles.checkmark}
                    resizeMode="contain"
                />
                <MyText h5 bold color={COLORS.textcolor} style={styles.title}>
                    Your account has been successfully created.
                </MyText>
                <MyText h6 color={COLORS.gray} style={styles.message}>
                    You can now start exploring
                </MyText>
                <TouchableOpacity style={styles.button} onPress={HandleLocationSelcction}>
                    <MyText h6 bold color={COLORS.white}>
                        Signin
                    </MyText>
                </TouchableOpacity>
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.screenbackgroundcolor,
        paddingHorizontal: adjust(12),
        justifyContent: 'center',

    },
    successContainer: {
        alignItems: 'center',
    },
    checkmark: {
        width: adjust(80),
        height: adjust(80),
        tintColor: COLORS.mainButtonscolor, // Matches the purple color from the button
    },
    title: {
        marginTop: adjust(20),
        textAlign: 'center',
    },
    message: {
        marginTop: adjust(10),
        textAlign: 'center',
        marginBottom: adjust(20),
    },
    button: {
        backgroundColor: COLORS.mainButtonscolor,
        width: '100%',
        height: adjust(40),
        borderRadius: adjust(8),
        alignItems: 'center',
        justifyContent: 'center',
    },
});

export default AccountsuccessScreen;
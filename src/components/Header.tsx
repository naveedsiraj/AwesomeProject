import React from 'react';
import { StyleSheet, View, TouchableOpacity, Image } from 'react-native';
import MyText from './Mytext';
import { COLORS } from '../Constant/Colors';
import adjust from '../hooks/adjust';

const Header = ({ title, onPress, iconSource, subtitle }: any) => {
    return (
        <View style={styles.container}>
            {/* Left Icon */}
            {onPress && iconSource && (
                <TouchableOpacity onPress={onPress} style={styles.iconContainer}>
                    <Image source={iconSource} style={styles.icon} />
                </TouchableOpacity>
            )}

            {/* Title + Optional Subtitle */}
            <View style={styles.textContainer}>
                <MyText h5 bold style={styles.title}>{title}</MyText>
                {subtitle ? (
                    <MyText p style={styles.subtitle}>{subtitle}</MyText>
                ) : null}
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        width: '100%',
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: COLORS.screenbackgroundcolor,
        paddingVertical: adjust(8),
        paddingHorizontal: adjust(12),
        gap: adjust(10),
    },
    iconContainer: {
        padding: adjust(4),
    },
    icon: {
        width: adjust(24),
        height: adjust(24),
        resizeMode: 'contain',
    },
    textContainer: {
        flexShrink: 1,
    },
    title: {
        color: COLORS.textcolor,
    },
    subtitle: {
        color: COLORS.gray,
        fontSize: adjust(12),
        marginTop: adjust(2),
    },
});

export default Header;

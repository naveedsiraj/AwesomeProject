import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Dropdown } from 'react-native-element-dropdown';
import { COLORS } from '../Constant/Colors';

interface DropDownProps {
    data: { label: string; value: string }[];
    placeholder?: string;
    label?: string;
    onSelect?: (value: string) => void;
}

const DropDown: React.FC<DropDownProps> = ({
    data,
    placeholder = 'Select item',
    label = 'Select Option',
    onSelect,
}) => {
    const [value, setValue] = useState<string | null>(null);
    const [isFocus, setIsFocus] = useState(false);

    const renderLabel = () => {
        if (value || isFocus) {
            return (
                <Text style={[styles.label, isFocus && { color: COLORS.mainButtonscolor }]}>
                    {label}
                </Text>
            );
        }
        return null;
    };

    return (
        <View >
            {renderLabel()}
            <Dropdown
                style={[
                    styles.dropdown,
                    isFocus && { borderColor: COLORS.mainButtonscolor, borderWidth: 1 },
                ]}
                placeholderStyle={styles.placeholderStyle}
                selectedTextStyle={styles.selectedTextStyle}
                inputSearchStyle={styles.inputSearchStyle}
                iconStyle={styles.iconStyle}
                data={data}
                search
                maxHeight={300}
                labelField="label"
                valueField="value"
                placeholder={!isFocus ? placeholder : '...'}
                searchPlaceholder="Search..."
                value={value}
                onFocus={() => setIsFocus(true)}
                onBlur={() => setIsFocus(false)}
                onChange={(item) => {
                    setValue(item.value);
                    setIsFocus(false);
                    onSelect?.(item.value);
                }}

            />
        </View>
    );
};

const styles = StyleSheet.create({
    dropdown: {
        height: 50,
        borderColor: COLORS.mainButtonscolor,
        borderWidth: 1,
        borderRadius: 8,
        paddingHorizontal: 8,
    },
    icon: {
        marginRight: 5,
    },
    label: {
        position: 'absolute',
        backgroundColor: COLORS.screenbackgroundcolor,
        left: 10,
        top: -8,
        zIndex: 999,
        paddingHorizontal: 8,
        fontSize: 14,
        fontWeight: '500',
    },
    placeholderStyle: {
        fontSize: 16,
        color: '#888',
    },
    selectedTextStyle: {
        fontSize: 16,
        color: '#000',
    },
    iconStyle: {
        width: 20,
        height: 20,
    },
    inputSearchStyle: {
        height: 40,
        fontSize: 16,
        color: '#000',
    },
    textIcon: {
        fontSize: 16,
        marginRight: 5,
        color: '#555',
    },
});

export default DropDown;

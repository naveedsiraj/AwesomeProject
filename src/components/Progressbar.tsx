import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import CircularProgressView from 'react-native-circular-progress-view';
import { COLORS } from '../Constant/Colors';
import adjust from '../hooks/adjust';

interface ProgressbarProps {
    value: number | string;
    size?: number;
    color?: string;
}

const Progressbar: React.FC<ProgressbarProps> = ({
    value,
    size = 100,
    color = COLORS.mainButtonscolor,
}) => {
    const safeValue = Number(value);
    const percent = isNaN(safeValue) ? 0 : Math.max(0, Math.min(safeValue, 100));
    const radius = size / 2;

    return (
        <View style={styles.container}>
            <CircularProgressView
                initialValue={percent}
                value={percent}
                radius={radius}
                maxValue={100}
                inActiveStrokeOpacity={0.4}
                inActiveStrokeWidth={15}
                activeStrokeWidth={20}
                duration={800}
                circleBackgroundColor={COLORS.white}
                activeStrokeColor={color}
                inActiveStrokeColor="#ddd"
            />
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        alignItems: 'center',
        justifyContent: 'center',
    },
    text: {
        position: 'absolute',
        fontWeight: '700',
        color: '#333',
    },
});

export default Progressbar;

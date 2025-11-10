import React from 'react';
import { StyleSheet, TouchableOpacity, ViewStyle, TextStyle, Image } from 'react-native';
import MyText from './Mytext';
import adjust from '../hooks/adjust';
import { COLORS } from '../Constant/Colors';

type CustomButtonProps = {
  title: string;
  onPress: () => void;
  buttonStyle?: ViewStyle | ViewStyle[];
  textStyle?: TextStyle | TextStyle[];
  disabled?: boolean;
  imageSource?: any; // Accepts image source (e.g., require('./image.png') or URI)
};

const CustomButton: React.FC<CustomButtonProps> = ({ title, onPress, buttonStyle, textStyle, disabled = false, imageSource }) => {
  const getButtonStyles = () => {
    const baseStyles: ViewStyle = {
      paddingVertical: adjust(10),
      paddingHorizontal: adjust(20),
      borderRadius: adjust(8),
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: COLORS.mainButtonscolor,
      flexDirection: 'row', // Align image and text horizontally
    };

    return [baseStyles, disabled && { backgroundColor: '#B0BEC5', opacity: 0.7 }, buttonStyle].filter(Boolean);
  };

  const getTextStyles = () => {
    const baseStyles: TextStyle = {
      fontSize: adjust(12),
      fontWeight: '500',
      color: COLORS.textcolor,
    };

    return [baseStyles, disabled && { color: '#78909C' }, textStyle].filter(Boolean);
  };

  const getImageStyles = () => ({
    width: adjust(20),
    height: adjust(20),
    marginRight: adjust(8),
  });

  return (
    <TouchableOpacity
      style={getButtonStyles()}
      onPress={disabled ? undefined : onPress}
      activeOpacity={0.7}
      disabled={disabled}
    >
      {imageSource && <Image source={imageSource} resizeMode="contain" style={getImageStyles()} />}
      <MyText  style={getTextStyles()}>{title}</MyText>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  // Base styles are handled dynamically
});

export default CustomButton;
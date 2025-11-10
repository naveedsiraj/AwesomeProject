import React from 'react';
import { View, StyleSheet } from 'react-native';
import MyText from '../../../components/Mytext';
import { COLORS } from '../../../Constant/Colors';
import adjust from '../../../hooks/adjust';
import BarcodeCreator from 'react-native-barcode-creator';

export type ScannedBarcodeCardProps = {
  value: string;
};

const ScannedBarcodeCard: React.FC<ScannedBarcodeCardProps> = ({ value }) => {
  if (!value) return null;
  return (
    <View style={styles.card}>
      <MyText h5 bold color={COLORS.textcolor}>Scanned Barcode:</MyText>
      <MyText h6 color={COLORS.gray}>{value}</MyText>
      <View>
        {(BarcodeCreator as unknown as React.ComponentType<any>) && (
          React.createElement(BarcodeCreator as unknown as React.ComponentType<any>, { value, format: 'CODE128' })
        )}
      </View>

    </View>
  );
};

const styles = StyleSheet.create({

  card: {
    width: "100%",
    height: adjust(60),
    backgroundColor: COLORS.white,
    borderRadius: adjust(12),
    borderWidth: 2,
    borderColor: COLORS.mainButtonscolor,
    alignItems: 'center',
    justifyContent: 'center',

  },

});

export default ScannedBarcodeCard;

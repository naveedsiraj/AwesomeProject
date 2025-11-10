import React from 'react';
import { StyleSheet, View, ActivityIndicator, Modal, Dimensions } from 'react-native';
import { COLORS } from '../Constant/Colors'; // adjust path if needed
import adjust from '../hooks/adjust';

const { width, height } = Dimensions.get('window');

const CustomLoader = ({ visible = false }) => {
  return (
    <Modal
      transparent
      animationType="fade"
      visible={visible}
      statusBarTranslucent
    >
      <View style={styles.overlay}>
        <View style={styles.loaderContainer}>
          <ActivityIndicator size="large" color={COLORS.backgroundcolor} />
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    width,
    height: height - adjust(32),
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 9999,
  },
  loaderContainer: {
    backgroundColor: COLORS.white,
    padding: adjust(30),
    borderRadius: adjust(10),
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
});

export default CustomLoader;

import { StatusBar, StyleSheet, useColorScheme, View } from 'react-native';
import React, { useEffect, useState } from 'react';
import RNBootSplash from 'react-native-bootsplash';
import CustomSplashScreen from './src/components/CustomSplashScreen';

function App() {
  const isDarkMode = useColorScheme() === 'dark';
  const [isSplashVisible, setIsSplashVisible] = useState(true);

  useEffect(() => {
    // Delay hiding the native splash until the custom splash is ready
    const hideSplash = async () => {
      await new Promise(resolve => setTimeout(resolve, 2000)); // Match custom splash duration
      RNBootSplash.hide({ fade: true });
      console.log("Native splash screen hidden");
      setIsSplashVisible(false); // Hide custom splash
    };
    hideSplash();
  }, []);

  return (
    <View style={styles.container}>
       <CustomSplashScreen />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});

export default App;
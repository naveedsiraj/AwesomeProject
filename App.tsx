import { StatusBar, StyleSheet, useColorScheme, View } from 'react-native';
import { Text } from 'react-native';
import React, { useEffect } from 'react';
import RNBootSplash from 'react-native-bootsplash';

function App() {
  const isDarkMode = useColorScheme() === 'dark';
    useEffect(() => {
     RNBootSplash.hide({ fade: true });
    console.log("Splash screen hidden");
  }, []);

  return (
    <View style={styles.container}>
      <Text> text </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});

export default App;

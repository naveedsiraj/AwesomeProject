import React, { useEffect } from 'react';
import { SafeAreaView, StatusBar, StyleSheet } from 'react-native';
import RNBootSplash from 'react-native-bootsplash';
import { NavigationContainer } from '@react-navigation/native';
import { AuthProvider } from "./src/context/AuthContext";
import AppNavigator from './src/Navigation/Appnavigator';
import { COLORS } from './src/Constant/Colors';


function App() {


  useEffect(() => {
    RNBootSplash.hide({ fade: true });
  }, []);

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar backgroundColor={COLORS.screenbackgroundcolor} barStyle="dark-content" />
      <NavigationContainer>
        <AuthProvider>
          <AppNavigator />
        </AuthProvider>
      </NavigationContainer>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});

export default App;


// import { StyleSheet, View } from 'react-native';
// import MyText from './src/components/Mytext';
// import React, { useEffect } from 'react';
// import RNBootSplash from 'react-native-bootsplash';

// import Mytesting from './src/Mytesting';

// const App = () => {
//   useEffect(() => {
//     RNBootSplash.hide({ fade: true });
//   }, []);

//   return (
//     <View style={{ flex: 1 }}>

//       <Mytesting />
//     </View>
//   );
// }

// const styles = StyleSheet.create({})

// export default App;
// import React, { useEffect, useRef } from "react";
// import { StyleSheet, View, Animated, Image } from "react-native";
// import LinearGradient from "react-native-linear-gradient";
// import { IMAGES_PATH } from "../Constant/ImagesPath";


// const CustomSplashScreen = ({ onFinish }:any) => {
//   const fade = useRef(new Animated.Value(0)).current;
//   const scale = useRef(new Animated.Value(0.8)).current;

//   useEffect(() => {
//     Animated.parallel([
//       Animated.timing(fade, {
//         toValue: 1,
//         duration: 1000,
//         useNativeDriver: true,
//       }),
//       Animated.spring(scale, {
//         toValue: 1,
//         friction: 4,
//         useNativeDriver: true,
//       }),
//     ]).start(() => {
//       setTimeout(() => onFinish && onFinish(), 1000);
//     });
//   }, []);

//   return (
//     <LinearGradient
//       colors={["#6D36B2", "#6D36B2"]} // you can add multiple colors for gradient
//       style={styles.container}
//     >
//       <Animated.Image
//         source={IMAGES_PATH.logo} // put your white logo here
//         style={[
//           styles.logo,
//           { opacity: fade, transform: [{ scale }] },
//         ]}
//         resizeMode="contain"
//       />
//     </LinearGradient>
//   );
// };

// export default CustomSplashScreen;

// const styles = StyleSheet.create({
//   container: {
//     flex: 1,
//     justifyContent: "center",
//     alignItems: "center",
//   },
//   logo: {
//     width: 120,
//     height: 120,
//   },
// });


import React from 'react';
import { View ,Text} from 'react-native';

// import { Container } from './styles';

const CustomSplashScreen: React.FC = () => {

  return <View>
    <Text>CustomSplashScreen</Text>
  </View>;
}

export default CustomSplashScreen;

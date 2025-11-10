import React, { useEffect } from "react";
import { StyleSheet, View, Image, Text } from "react-native";
import LinearGradient from "react-native-linear-gradient";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withDelay,
  withSpring,
  Easing,
} from "react-native-reanimated";
import { IMAGES_PATH } from "../Constant/ImagesPath";

const CustomSplashScreen = ({ onFinish }: { onFinish?: () => void }) => {
  // Shared values for logo animation
  const logoOpacity = useSharedValue(0);
  const logoScale = useSharedValue(0);

  // Shared values for text animation
  const textOpacity = useSharedValue(0);
  const textScale = useSharedValue(0);

  // Animated styles for logo
  const logoAnimatedStyle = useAnimatedStyle(() => ({
    opacity: logoOpacity.value,
    transform: [{ scale: logoScale.value }],
  }));

  // Animated styles for text
  const textAnimatedStyle = useAnimatedStyle(() => ({
    opacity: textOpacity.value,
    transform: [{ scale: textScale.value }],
  }));

  useEffect(() => {
    // Logo animation: Fade in and scale up with spring effect after 1-second delay
    logoOpacity.value = withDelay(
      1000,
      withTiming(1, { duration: 800, easing: Easing.bezier(0.68, -0.55, 0.265, 1.55) })
    );
    logoScale.value = withDelay(
      1000,
      withSpring(1, { damping: 10, stiffness: 100 })
    );

    // Text animation: Fade in and scale up after logo animation starts
    textOpacity.value = withDelay(
      1200, // Slight delay after logo
      withTiming(1, { duration: 800, easing: Easing.bezier(0.68, -0.55, 0.265, 1.55) })
    );
    textScale.value = withDelay(
      1200,
      withSpring(1, { damping: 10, stiffness: 100 })
    );

    // Call onFinish callback after animations complete
    if (onFinish) {
      setTimeout(() => {
        onFinish();
      }, 2500); // Increased to account for animation duration
    }
  }, [onFinish]);

  return (
    <LinearGradient
      colors={["#6B43B4", "#6B43B4"]} /// Refined gradient: Indigo to Purple to Light Pink
      style={styles.container}
    >
      <Animated.View style={[styles.logoContainer, logoAnimatedStyle]}>
        <Image
          source={IMAGES_PATH.logo}
          resizeMode="contain"
          style={styles.logo}
        />
      </Animated.View>
      <Animated.Text style={[styles.text, textAnimatedStyle]}>
        Quanty Pro
      </Animated.Text>
    </LinearGradient>
  );
};

export default CustomSplashScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#4B0082", // Fallback background
  },
  logoContainer: {
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 10, // For Android shadow
  },
  logo: {
    width: 120, // Slightly larger logo
    height: 120,
  },
  text: {
    fontSize: 28, // Larger text for prominence
    fontWeight: "700", // Bolder for professional look
    color: "#FFFFFF",
    marginTop: 30,
    letterSpacing: 3,
    textShadowColor: "rgba(0, 0, 0, 0.3)", // Subtle text shadow
    textShadowOffset: { width: 2, height: 2 },
    textShadowRadius: 4,
  },
});
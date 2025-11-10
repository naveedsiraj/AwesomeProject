import React, { useState } from "react";
import { StyleSheet, View, TextInput, TouchableOpacity, Image } from "react-native";
import MyText from "../../components/Mytext";
import { COLORS } from "../../Constant/Colors";
import adjust from "../../hooks/adjust";
import { IMAGES_PATH } from "../../Constant/ImagesPath";
import { useAuth } from "../../context/AuthContext";
import { useNavigation } from "@react-navigation/native";
import { SCREEN_NAMES } from "../../Constant/Screennames";
import CustomLoader from "../../components/CustomLoader";

const LoginScreen = () => {
  const { handleSignin, loading } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const { navigate }: any = useNavigation();

  const handleTogglePassword = () => setShowPassword(!showPassword);

  return (
    <View style={styles.container}>
      <CustomLoader visible={loading} />

      <View style={styles.logoContainer}>
        <Image source={IMAGES_PATH.brandlogo} style={styles.logo} resizeMode="contain" />
        <MyText h5 color={COLORS.textcolor} style={styles.footerText}>
          Smart Inventory in Seconds
        </MyText>
        <MyText h6 bold color={COLORS.textcolor} style={styles.subtext}>
          Sign in to Your Account
        </MyText>
      </View>

      <MyText h6 color={COLORS.textcolor} style={styles.label}>E-mail</MyText>
      <TextInput
        style={styles.input}
        value={email}
        onChangeText={setEmail}
        placeholder="your@email.com"
        keyboardType="email-address"
        autoCapitalize="none"
      />

      <MyText h6 color={COLORS.textcolor} style={styles.label}>Password</MyText>
      <View style={styles.passwordContainer}>
        <TextInput
          style={styles.inputPassword}
          value={password}
          onChangeText={setPassword}
          placeholder="********"
          secureTextEntry={!showPassword}
        />
        <TouchableOpacity style={styles.iconContainer} onPress={handleTogglePassword}>
          <Image
            source={showPassword ? IMAGES_PATH.Eyesopen : IMAGES_PATH.Eyesclose}
            resizeMode="contain"
            style={styles.icon}
          />
        </TouchableOpacity>
      </View>

      <View style={styles.actionsContainer}>
        <TouchableOpacity style={styles.button} onPress={() => handleSignin(email, password)}>
          <MyText h6 bold color={COLORS.white}>Sign In</MyText>
        </TouchableOpacity>

        <TouchableOpacity onPress={() => navigate(SCREEN_NAMES.FORGETPASSWORD_SCREEN)}>
          <MyText p color={COLORS.backgroundcolor}>Forgot your password?</MyText>
        </TouchableOpacity>

        <TouchableOpacity onPress={() => navigate(SCREEN_NAMES.SiGNUP_SCREEN)}>
          <MyText p color={COLORS.textcolor}>
            Don't have an account?
            <MyText p color={COLORS.backgroundcolor}> Sign up</MyText>
          </MyText>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, paddingHorizontal: adjust(12), backgroundColor: COLORS.screenbackgroundcolor },
  logoContainer: { alignItems: "center", marginVertical: adjust(50) },
  logo: { width: adjust(220), height: adjust(50) },
  footerText: { marginTop: adjust(10) },
  subtext: { marginTop: adjust(20), textAlign: "center" },
  label: { marginBottom: 5 },
  input: {
    width: "100%", height: adjust(40),
    borderWidth: 1, borderColor: COLORS.backgroundcolor,
    borderRadius: adjust(8), marginBottom: adjust(20),
    paddingHorizontal: adjust(10),
  },
  passwordContainer: {
    flexDirection: "row", alignItems: "center",
    borderWidth: 1, borderColor: COLORS.backgroundcolor,
    borderRadius: adjust(8), marginBottom: adjust(20),
    paddingHorizontal: adjust(10),
  },
  inputPassword: { flex: 1, height: adjust(40) },
  iconContainer: { paddingHorizontal: adjust(8) },
  icon: { width: adjust(20), height: adjust(20), tintColor: COLORS.backgroundcolor },
  button: {
    width: "100%", backgroundColor: COLORS.backgroundcolor,
    height: adjust(40), borderRadius: adjust(10),
    justifyContent: "center", alignItems: "center", marginBottom: adjust(10),
  },
  actionsContainer: { width: "100%", alignItems: "center", gap: adjust(10) },
});

export default LoginScreen;

import React, { useEffect, useState } from 'react';
import { StyleSheet, View, Image, Platform } from 'react-native';
import MyText from '../../components/Mytext';
import adjust from '../../hooks/adjust';
import { COLORS } from '../../Constant/Colors';
import { IMAGES_PATH } from '../../Constant/ImagesPath';
import CustomButton from '../../components/CustomButton';
import { useNavigation } from '@react-navigation/native';
import { SCREEN_NAMES } from '../../Constant/Screennames';
import { useAuth } from '../../context/AuthContext';
import { GoogleSignin } from '@react-native-google-signin/google-signin';

const LandingScreen = () => {
  const { GoogleSignIn, FacebookSignIn, loginWithApple } = useAuth();




  const { navigate }: any = useNavigation()

  const handleSignUp = () => {
    navigate(SCREEN_NAMES.SiGNUP_SCREEN)

  };

  const handleLogin = () => {
    navigate(SCREEN_NAMES.LOGINSCREEN)
  }


  return (
    <View style={styles.container}>
      <View style={styles.logoContainer}>
        <Image source={IMAGES_PATH.brandlogo} style={styles.logo} resizeMode="contain" />
        <MyText h5 color={COLORS.textcolor} style={styles.footerText}>
          Smart Inventory in Seconds
        </MyText>
        <MyText h6 bold color={COLORS.textcolor} style={styles.subtext}>
          Signup to get Started
        </MyText>
      </View>



      <CustomButton
        title="signup"
        onPress={handleSignUp}
        buttonStyle={styles.signupButton}
        textStyle={styles.signupButtonText}
      />

      <CustomButton
        title="signin"
        onPress={handleLogin}
        buttonStyle={styles.loginButton}
        textStyle={styles.loginButtonText}
      />

      <View style={styles.dividerContainer}>
        <View style={styles.dividerLine} />
        <MyText p color={COLORS.textcolor} style={styles.orText}>
          Or
        </MyText>
        <View style={styles.dividerLine} />
      </View>


      {Platform.OS === 'android' && (
        <CustomButton
          title="Continue with Google"
          onPress={GoogleSignIn}
          buttonStyle={styles.socialButton}
          textStyle={styles.socialButtonText}
          imageSource={IMAGES_PATH.GoogleIcon}
        />
      )}
      <CustomButton
        title="Continue with Facebook"
        onPress={FacebookSignIn}
        buttonStyle={styles.socialButton}
        textStyle={styles.socialButtonText}
        imageSource={IMAGES_PATH.facebookIcon}
      />

      {Platform.OS === 'ios' && (
        <CustomButton
          title="Continue with Apple"
          onPress={loginWithApple}
          buttonStyle={styles.socialButton}
          textStyle={styles.socialButtonText}
          imageSource={IMAGES_PATH.appleIcon}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.screenbackgroundcolor,
    alignItems: 'center',
    paddingHorizontal: adjust(12),
  },
  logoContainer: {
    alignItems: 'center',
    marginVertical: adjust(50),
  },
  logo: {
    width: adjust(220),
    height: adjust(50),
  },
  footerText: {
    marginTop: adjust(10),
  },
  subtext: {
    marginTop: adjust(20),
    textAlign: "center"
  },
  signupButton: {
    width: '100%',
    height: adjust(40),
    backgroundColor: COLORS.mainButtonscolor,
    marginBottom: adjust(6),
  },
  signupButtonText: {
    fontWeight: 'bold',
    color: COLORS.white,
  },
  loginButton: {
    width: '100%',
    height: adjust(40),
    backgroundColor: COLORS.screenbackgroundcolor,
    marginTop: adjust(6),
    borderWidth: 1.5,
    borderColor: COLORS.mainButtonscolor,
    paddingVertical: adjust(8),
  },
  loginButtonText: {
    color: COLORS.textcolor,
    fontWeight: 'bold',
  },
  dividerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
    gap: adjust(16),
    marginVertical: adjust(10),
    marginLeft: adjust(16),
  },
  dividerLine: {
    borderWidth: 0.7,
    width: '40%',
    borderColor: COLORS.textcolor,
  },
  orText: {
    marginVertical: adjust(10),
  },
  socialButton: {
    width: '100%',
    height: adjust(40),
    backgroundColor: COLORS.screenbackgroundcolor,
    marginTop: adjust(6),
    borderWidth: 1.5,
    borderColor: COLORS.mainButtonscolor,
    paddingVertical: adjust(6),
    marginVertical: adjust(6),
  },
  socialButtonText: {
    color: COLORS.textcolor,
    fontWeight: 'bold',
  },
});

export default LandingScreen;

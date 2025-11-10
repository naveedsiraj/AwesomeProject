import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { SCREEN_NAMES } from "../Constant/Screennames";

import LandingScreen from "../Modules/Login/LandingScreen";
import LoginScreen from "../Modules/Login/LoginScreen";
import SignupScreen from "../Modules/Login/SignupScreen";
import AccountsuccessScreen from "../Modules/Login/AccountSuccessScreen";
import ForgetPasswordScreen from "../Modules/Login/ForgetPasswordScreen";
import VerificationScreen from "../Modules/Login/VerficationScreen";

const Stack = createNativeStackNavigator();

const AuthStack = () => {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name={SCREEN_NAMES.LANDING_SCREEN} component={LandingScreen} />
      <Stack.Screen name={SCREEN_NAMES.LOGINSCREEN} component={LoginScreen} />
      <Stack.Screen name={SCREEN_NAMES.SiGNUP_SCREEN} component={SignupScreen} />
      <Stack.Screen name={SCREEN_NAMES.ACCOUNTSUCCESS_SCREEN} component={AccountsuccessScreen} />
      <Stack.Screen name={SCREEN_NAMES.FORGETPASSWORD_SCREEN} component={ForgetPasswordScreen} />
      <Stack.Screen name={SCREEN_NAMES.VERIFICATION_SCREEN} component={VerificationScreen} />
    </Stack.Navigator>
  );
};

export default AuthStack;

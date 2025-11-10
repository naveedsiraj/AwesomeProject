import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { STACK_NAMES } from "../Constant/Screennames";

import AuthStack from "./AuthStack";
import OnboardingStack from "./OnboardingStack";
import AppStack from "./Appstack";

const Stack = createNativeStackNavigator();

const RootStack = () => {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name={STACK_NAMES.AUTH_STACK} component={AuthStack} />
      <Stack.Screen name={STACK_NAMES.ONBOARDING_STACK} component={OnboardingStack} />
      <Stack.Screen name={STACK_NAMES.APP_STACK} component={AppStack} />
    </Stack.Navigator>
  );
};

export default RootStack;

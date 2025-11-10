import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { SCREEN_NAMES } from "../Constant/Screennames";

import LocationSelectionScreen from "../Modules/Login/LocationSelectionScreen";

const Stack = createNativeStackNavigator();

const OnboardingStack = () => {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name={SCREEN_NAMES.LOCATIONSELECTION_SCREEN} component={LocationSelectionScreen} />
    </Stack.Navigator>
  );
};

export default OnboardingStack;

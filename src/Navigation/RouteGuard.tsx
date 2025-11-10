import React, { useEffect } from "react";
import { useNavigation } from "@react-navigation/native";
import { STACK_NAMES } from "../Constant/Screennames";
import { useAuth } from "../context/AuthContext";

interface RouteGuardProps {
  children: React.ReactNode;
}

const RouteGuard: React.FC<RouteGuardProps> = ({ children }) => {
  const navigation = useNavigation<any>();
  const { user, signupuser, location } = useAuth();


  console.log("test")
  console.log({ user, location })
  console.log("test")

  useEffect(() => {
    if (signupuser && !user) {
      return;
    }

    if (user && location) {
      navigation.reset({
        index: 0,
        routes: [{ name: STACK_NAMES.APP_STACK }],
      });
    } else if (user && !location) {
      navigation.reset({
        index: 0,
        routes: [{ name: STACK_NAMES.ONBOARDING_STACK }],
      });
    } else if (!user) {
      navigation.reset({
        index: 0,
        routes: [{ name: STACK_NAMES.AUTH_STACK }],
      });
    }
  }, [user, signupuser, location, navigation]);

  return <>{children}</>;
};

export default RouteGuard;

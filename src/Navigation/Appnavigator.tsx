import React, { useState, useEffect } from "react";
import { StyleSheet } from "react-native";
import CustomSplashScreen from "../components/CustomSplashScreen";
import { useAuth } from "../context/AuthContext";
import RootStack from "./Rootstack";
import RouteGuard from "../Navigation/RouteGuard";
import CustomLoader from "../components/CustomLoader";
import BottomTab from "./BottomTab";

const AppNavigator = () => {
  const [showSplash, setShowSplash] = useState(true);
  const { isDataLoaded, loading } = useAuth();

  useEffect(() => {
    const timer = setTimeout(() => setShowSplash(false), 3000);
    return () => clearTimeout(timer);
  }, []);


  if (showSplash) {
    return <CustomSplashScreen />;
  }

  if (loading || !isDataLoaded) {
    return <CustomLoader visible={true} />;
  }

  return (
    <RouteGuard>
      <RootStack />
      {/* <BottomTab /> */}
    </RouteGuard>
  );
};

const styles = StyleSheet.create({});

export default AppNavigator;

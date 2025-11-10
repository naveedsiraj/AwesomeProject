import React from 'react';
import { StyleSheet, View } from 'react-native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { SCREEN_NAMES } from '../Constant/Screennames';
import HomeScreen from '../Modules/Dashbaord/HomeScreen';
import LocationScreen from '../Modules/Dashbaord/Screens/LocationScreen';
import AddInventoryScreen from '../Modules/Dashbaord/Screens/AddInventoryScreen';
import InventoryCompleted from '../Modules/Dashbaord/Screens/InventoryCompleted';
import LowStockAlertScreen from '../Modules/Dashbaord/Screens/LowStockAlertScreen';
import ReportsScreen from '../Modules/Dashbaord/Screens/ReportsScreen';
import NewOrderScreen from '../Modules/Dashbaord/Screens/NewOrderScreen';
import EditInventoryScreen from '../Modules/Dashbaord/Screens/EditInventoryScreen';

const Stack = createNativeStackNavigator();

const HomeStack = () => {
    return (
        <Stack.Navigator initialRouteName={SCREEN_NAMES.HOME_SCREEN} screenOptions={{ headerShown: false }}>
            <Stack.Screen name={SCREEN_NAMES.HOME_SCREEN} component={HomeScreen} />
            <Stack.Screen name={SCREEN_NAMES.LOCATION_SCREEEN} component={LocationScreen} />
            <Stack.Screen name={SCREEN_NAMES.ADD_INVENTORY_SCREEN} component={AddInventoryScreen} />
            <Stack.Screen name={SCREEN_NAMES.INVENTORY_COMPLETED_SCREEN} component={InventoryCompleted} />
            <Stack.Screen name={SCREEN_NAMES.LOW_STOCK_ALERTS_SCREEN} component={LowStockAlertScreen} />
            <Stack.Screen name={SCREEN_NAMES.REPORTS_SCREEN} component={ReportsScreen} />
            <Stack.Screen name={SCREEN_NAMES.NEW_ORDER_SCREEN} component={NewOrderScreen} />
            <Stack.Screen name={SCREEN_NAMES.EDITINVENTORY_SCREEN} component={EditInventoryScreen} />
        </Stack.Navigator>
    );
}

const styles = StyleSheet.create({})

export default HomeStack;

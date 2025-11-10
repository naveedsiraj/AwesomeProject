import { StyleSheet, View, Image, Platform, Dimensions } from 'react-native';
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { SCREEN_NAMES } from '../Constant/Screennames';
import HomeScreen from '../Modules/Dashbaord/HomeScreen';
import Reports from '../Modules/Reports';
import AskAi from '../Modules/Ai';
import Inventory from '../Modules/Inventory/Index';
import SettingScreen from '../Modules/Setting/SettingScreen';
import { IMAGES_PATH } from '../Constant/ImagesPath';
import adjust from '../hooks/adjust';
import { COLORS } from '../Constant/Colors';
import HomeStack from './HomeStack';

const Tab = createBottomTabNavigator();

const { height, width } = Dimensions.get("window");

// scale factor for responsiveness
const TAB_HEIGHT = Platform.OS === "ios" ? height * 0.08 : height * 0.09;

const icons = {
  [SCREEN_NAMES.HOMESCREEN]: IMAGES_PATH.HOME,
  [SCREEN_NAMES.REPORTS_SCREEN]: IMAGES_PATH.REPORTS,
  [SCREEN_NAMES.AI_SCREEN]: IMAGES_PATH.AI,
  [SCREEN_NAMES.INVENTORY_SCREEN]: IMAGES_PATH.INVENTORY,
  [SCREEN_NAMES.SETTING_SCREEN]: IMAGES_PATH.SETTING,
};

const BottomTab = () => {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarStyle: styles.tabBar,

        // ✅ label colors
        tabBarActiveTintColor: COLORS.backgroundcolor,
        tabBarInactiveTintColor: COLORS.textcolor,
        tabBarLabelStyle: {
          marginTop: adjust(4),
          fontSize: width < 360 ? adjust(8) : adjust(10), // smaller on small screens
        },

        // ✅ icon colors
        tabBarIcon: ({ focused, color }) => {
          const isHome = route.name === SCREEN_NAMES.HOMESCREEN;
          const iconSize = isHome ? adjust(20) : adjust(30);

          return (
            <View style={focused ? styles.activeIconContainer : null}>
              <Image
                source={icons[route.name]}
                style={[
                  styles.tabIcon,
                  {
                    width: iconSize,
                    height: iconSize,
                    tintColor: focused ? COLORS.backgroundcolor : COLORS.textcolor, // 👈 tintColor for active/inactive
                  },
                ]}
              />
            </View>
          );
        },
      })}
    >
      <Tab.Screen name={SCREEN_NAMES.HOMESCREEN} component={HomeStack} />
      <Tab.Screen name={SCREEN_NAMES.INVENTORY_SCREEN} component={Inventory} />
      <Tab.Screen name={SCREEN_NAMES.AI_SCREEN} component={AskAi} />
      <Tab.Screen name={SCREEN_NAMES.REPORTS_SCREEN} component={Reports} />
      <Tab.Screen name={SCREEN_NAMES.SETTING_SCREEN} component={SettingScreen} />
    </Tab.Navigator>
  );
};

const styles = StyleSheet.create({
  tabIcon: {
    resizeMode: 'contain',
    marginTop: adjust(6),
  },
  activeIconContainer: {
    padding: adjust(8),
    borderRadius: adjust(50),
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabBar: {
    height: TAB_HEIGHT,
    backgroundColor: COLORS.screenbackgroundcolor,
    borderTopWidth: 2,
    borderTopColor: "black"
  },
});

export default BottomTab;

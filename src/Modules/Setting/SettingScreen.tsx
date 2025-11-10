import React from 'react';
import { ScrollView, StyleSheet, View, TouchableOpacity, Image } from 'react-native';
import MyText from '../../components/Mytext';
import adjust from '../../hooks/adjust';
import { COLORS } from '../../Constant/Colors';
import { IMAGES_PATH } from '../../Constant/ImagesPath';
import { useAuth } from "../../context/AuthContext";
import { useNavigation } from "@react-navigation/native";

const SettingScreen = () => {
      const { handleLogout } = useAuth();
        const navigation: any = useNavigation();

const settingsItems = [
    { 
      id: 1, 
      title: "Terms and Conditions", 
      icon: IMAGES_PATH.TERMSANDCONDITION, 
      onPress: () => navigation.navigate("TermsAndConditionsScreen") 
    },
    { 
      id: 2, 
      title: "Privacy Policy", 
      icon: IMAGES_PATH.PRIVACYPOLICY, 
      onPress: () => navigation.navigate("PrivacyPolicyScreen") 
    },
    { 
      id: 3, 
      title: "How to Use App", 
      icon: IMAGES_PATH.USAGEAPP, 
      onPress: () => navigation.navigate("UsageGuideScreen") 
    },
    { 
      id: 4, 
      title: "Help and support", 
      icon: IMAGES_PATH.HELPANDSUPPORT, 
      onPress: () => navigation.navigate("HelpSupportScreen") 
    },
    { 
      id: 5, 
      title: "Log Out", 
      icon: IMAGES_PATH.LOGOUT, 
      onPress: () => handleLogout() 
    },
  ];

  return (
    <View style={styles.container}>
      <ScrollView>
        <MyText h3 bold style={styles.header}>Settings</MyText>

        {settingsItems.map(item => (
          <TouchableOpacity key={item.id} style={styles.row} onPress={item.onPress}>
            <Image source={item.icon} style={styles.icon} resizeMode="contain" />
            <MyText h6 style={styles.text}>{item.title}</MyText>
          </TouchableOpacity>
        ))}

        {/* Delete account section */}
        <TouchableOpacity style={styles.deleteRow} onPress={handleLogout}>
          <Image source={IMAGES_PATH.DELETEACCOUNT} style={styles.icon} resizeMode="contain" tintColor={COLORS.red} />
          <MyText h6 color="red" bold>Delete Account</MyText>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    marginHorizontal: adjust(12),
    paddingTop: adjust(20),
    backgroundColor: COLORS.screenbackgroundcolor,
  },
  header: {
    marginBottom: adjust(20),
    color: COLORS.textcolor,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: adjust(14),
    borderBottomWidth: 1,
    borderBottomColor: COLORS.gray,
  },
  icon: {
    width: adjust(20),
    height: adjust(20),
    marginRight: adjust(12),
    tintColor: COLORS.backgroundcolor,
  },
  text: {
    color: COLORS.textcolor,
  },
  deleteRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: adjust(16),
    marginTop: adjust(30),
  }
});

export default SettingScreen;

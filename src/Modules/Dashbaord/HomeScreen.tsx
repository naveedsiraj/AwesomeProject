import React, { useState, useEffect, useRef } from "react";
import {
  ScrollView,
  StyleSheet,
  View,
  Image,
  TouchableOpacity,
  Animated,
} from "react-native";
import LinearGradient from "react-native-linear-gradient";
import MyText from "../../components/Mytext";
import adjust from "../../hooks/adjust";
import { COLORS } from "../../Constant/Colors";
import { IMAGES_PATH } from "../../Constant/ImagesPath";
import { useAuth } from "../../context/AuthContext";
import { useNavigation } from "@react-navigation/native";
import { SCREEN_NAMES } from "../../Constant/Screennames";

const HomeScreen = () => {
  const [activeCard, setActiveCard] = useState("Inventory Completed Today");
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.9)).current;
  const { displayname } = useAuth();
  const navigation: any = useNavigation();

  const handleCardPress = (cardTitle: string) => {

    setActiveCard(cardTitle);

    switch (cardTitle) {
      case "Inventory Completed Today":
        navigation.navigate(SCREEN_NAMES.INVENTORY_COMPLETED_SCREEN);
        break;
      case "Completed Orders":
        navigation.navigate(SCREEN_NAMES.COMPLETED_ORDERS_SCREEN);
        break;
      case "Low Stock Alerts":
        navigation.navigate(SCREEN_NAMES.LOW_STOCK_ALERTS_SCREEN);
        break;
      case "Add Inventory":
        navigation.navigate(SCREEN_NAMES.ADD_INVENTORY_SCREEN);
        break;
      case "New Order":
        navigation.navigate(SCREEN_NAMES.NEW_ORDER_SCREEN);
        break;
      case "Reports":
        navigation.navigate(SCREEN_NAMES.REPORTS_SCREEN);
        break;
      default:
        break;
    }
  };

  /** Card list */
  const cards = [
    { id: 1, title: "Inventory Completed Today" },
    { id: 2, title: "Completed Orders" },
    { id: 3, title: "Low Stock Alerts" },
    { id: 4, title: "Add Inventory" },
    { id: 5, title: "New Order" },
    { id: 6, title: "Reports" },
  ];

  /** Animation setup */
  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 600,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        friction: 6,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);


  const renderCard = (card: any) => {
    const isActive = activeCard === card.title;

    const CardWrapper: any = isActive ? LinearGradient : View;
    const cardStyle = isActive
      ? styles.activeCard
      : styles.card;

    return (
      <Animated.View
        style={{
          transform: [{ scale: scaleAnim }],
          opacity: fadeAnim,
        }}
      >
        <CardWrapper
          {...(isActive && {
            colors: ["rgba(161, 116, 244, 0.8)", "rgba(185, 182, 190, 0.3)"],
            start: { x: 0, y: 0 },
            end: { x: 0, y: 1 },
          })}
          style={cardStyle}
        >
          <View style={styles.cardContent}>
            <MyText h6 color={COLORS.white}>
              {card.title}
            </MyText>
            <Image
              style={styles.arrowimage}
              source={IMAGES_PATH.ARROWRIGT}
              resizeMode="contain"
            />
          </View>
        </CardWrapper>
      </Animated.View>
    );
  };

  return (
    <View style={styles.container}>

      <Animated.View style={{ opacity: fadeAnim, transform: [{ scale: scaleAnim }] }}>
        <View style={styles.header}>
          <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
            <MyText h4 bold color={COLORS.textcolor}>
              Welcome back,{" "}
              {displayname
                ? displayname.length > 8
                  ? displayname.substring(0, 16) + "..."
                  : displayname
                : "User"}
            </MyText>

            <TouchableOpacity onPress={() => navigation.navigate(SCREEN_NAMES.LOCATION_SCREEEN)}>
              <Image
                source={IMAGES_PATH.LOCATION}
                resizeMode="contain"
                tintColor={COLORS.mainButtonscolor}
                style={{ width: adjust(22), height: adjust(22), marginHorizontal: adjust(4) }}
              />
            </TouchableOpacity>
          </View>
          <MyText p color={COLORS.gray}>
            Here's your inventory overview
          </MyText>
        </View>
      </Animated.View>

      {/* Cards */}
      <ScrollView showsVerticalScrollIndicator={false}>
        <Animated.View style={{ opacity: fadeAnim, transform: [{ scale: scaleAnim }] }}>
          <View style={styles.heroContainer}>
            <Image
              source={IMAGES_PATH.BACKGROUND}
              style={styles.heroImage}
              resizeMode="cover"
            />
          </View>
        </Animated.View>

        {cards.map((card) => (
          <TouchableOpacity
            key={card.id}
            style={styles.cardContainer}
            onPress={() => handleCardPress(card.title)}
          >
            {renderCard(card)}
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );
};


const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.screenbackgroundcolor,
    paddingHorizontal: adjust(16),
    paddingTop: adjust(20),
  },
  header: { marginBottom: adjust(20) },
  heroContainer: { marginBottom: adjust(20) },
  heroImage: {
    width: "100%",
    height: adjust(180),
    borderRadius: adjust(12),
  },
  cardContainer: { marginBottom: adjust(12) },
  card: {
    backgroundColor: COLORS.mainButtonscolor,
    borderRadius: adjust(8),
    minHeight: adjust(80),
  },
  activeCard: {
    borderRadius: adjust(12),
    minHeight: adjust(130),
  },
  cardContent: {
    padding: adjust(10),
    flexDirection: "row",
    justifyContent: "space-between",
  },
  arrowimage: {
    width: adjust(20),
    height: adjust(20),
    tintColor: COLORS.white,
  },
});

export default HomeScreen;

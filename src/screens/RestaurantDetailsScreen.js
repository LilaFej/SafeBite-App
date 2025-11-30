import React, { useState, useEffect } from "react";
import { View, ScrollView, Image, StyleSheet, ActivityIndicator, Linking, Platform } from "react-native";
import { Title, Paragraph, IconButton, Button, Chip } from "react-native-paper";
import { placeDetails } from "../services/placesService";
import { isFavorite, saveFavorite, removeFavorite } from "../services/storage";
import MaterialCommunityIcons from "react-native-vector-icons/MaterialCommunityIcons";

const RestaurantDetailsScreen = ({ route }) => {
  const { place_id } = route.params;
  const [restaurant, setRestaurant] = useState(null);
  const [loading, setLoading] = useState(true);
  const [fav, setFav] = useState(false);

  useEffect(() => {
    loadRestaurantDetails();
    checkFavoriteStatus();
  }, [place_id]);

  async function loadRestaurantDetails() {
    try {
      setLoading(true);
      const details = await placeDetails(place_id);
      setRestaurant(details);
    } catch (e) {
      console.error("Failed to load restaurant details:", e);
    } finally {
      setLoading(false);
    }
  }

  async function checkFavoriteStatus() {
    const favorited = await isFavorite(place_id);
    setFav(favorited);
  }

  async function toggleFavorite() {
    if (!restaurant) return;
    
    if (fav) {
      await removeFavorite(place_id);
      setFav(false);
    } else {
      const toSave = {
        place_id: restaurant.place_id,
        name: restaurant.name,
        rating: restaurant.rating,
        address: restaurant.address,
        dietary: [],
        photoUrl: restaurant.photoUrl
      };
      await saveFavorite(toSave);
      setFav(true);
    }
  }

  function getOpeningHoursText() {
    if (!restaurant?.opening_hours) return null;

    const { open_now, weekday_text } = restaurant.opening_hours;
    const today = new Date().getDay();
    const todayHours = weekday_text ? weekday_text[today === 0 ? 6 : today - 1] : null;
    
    return {
      isOpen: open_now,
      text: todayHours || (open_now ? "Open now" : "Closed")
    };
  }

  async function openDirections() {
    if (!restaurant?.geometry?.location) return;

    const { lat, lng } = restaurant.geometry.location;
    const label = encodeURIComponent(restaurant.name);
    
    const url = Platform.select({
      ios: `maps://app?daddr=${lat},${lng}&dirflg=d`,
      android: `google.navigation:q=${lat},${lng}`,
    });

    try {
      const supported = await Linking.canOpenURL(url);
      if (supported) {
        await Linking.openURL(url);
      } else {
        
        const webUrl = `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`;
        await Linking.openURL(webUrl);
      }
    } catch (error) {
      console.error("Failed to open directions:", error);
    }
  }

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#0f9b45" />
      </View>
    );
  }

  if (!restaurant) {
    return (
      <View style={styles.errorContainer}>
        <MaterialCommunityIcons 
        name="alert-circle" 
        size={48} 
        color="#d32f2f" />
        <Paragraph style={styles.errorText}>Failed to load restaurant details</Paragraph>
      </View>
    );
  }

  const hoursInfo = getOpeningHoursText();

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Image
        source={{
          uri: restaurant.photoUrl || "https://via.placeholder.com/800x500?text=No+Image+Available"
        }}
        style={styles.image}
      />

      <View style={styles.header}>
        <View style={{ flex: 1 }}>
          <Title style={styles.title}>{restaurant.name}</Title>
          {restaurant.rating && (
            <View style={styles.ratingRow}>
              <MaterialCommunityIcons 
              name="star" 
              size={18} 
              olor="#ffa500" />
              <Paragraph style={styles.ratingText}>{restaurant.rating} / 5</Paragraph>
            </View>
          )}
        </View>
        <IconButton
          icon={fav ? "heart" : "heart-outline"}
          size={28}
          onPress={toggleFavorite}
          iconColor="#d32f2f"
        />
      </View>

      {restaurant.address && (
        <View style={styles.section}>
          <View style={styles.sectionRow}>
            <MaterialCommunityIcons 
            name="map-marker" 
            size={20} 
            color="#0f9b45" />
            <Paragraph style={styles.sectionText}>{restaurant.address}</Paragraph>
          </View>
        </View>
      )}

      {hoursInfo && (
        <View style={styles.section}>
          <View style={styles.sectionRow}>
            <MaterialCommunityIcons 
              name="clock-outline" 
              size={20} 
              color={hoursInfo.isOpen ? "#0f9b45" : "#d32f2f"} 
            />
            <Paragraph style={[
              styles.sectionText,
              { color: hoursInfo.isOpen ? "#0f9b45" : "#d32f2f", fontWeight: "600" }
            ]}>
              {hoursInfo.isOpen ? "Open" : "Closed"}
            </Paragraph>
          </View>
          <Paragraph style={styles.hoursDetail}>{hoursInfo.text}</Paragraph>
        </View>
      )}

      {restaurant.phone && (
        <View style={styles.section}>
          <View style={styles.sectionRow}>
            <MaterialCommunityIcons 
            name="phone" 
            size={20} 
            color="#0f9b45" />
            <Paragraph style={styles.sectionText}>{restaurant.phone}</Paragraph>
          </View>
        </View>
      )}

      <Button
        mode="contained"
        buttonColor="#0f9b45"
        style={styles.directionsBtn}
        contentStyle={styles.btnContent}
        icon="directions"
        onPress={openDirections}
      >
        Get Directions
      </Button>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 16,
    paddingBottom: 40,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  errorContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  errorText: {
    marginTop: 12,
    color: "#d32f2f",
    fontSize: 16,
  },
  image: {
    width: "100%",
    height: 250,
    borderRadius: 12,
    marginBottom: 16,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: "700",
  },
  ratingRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 4,
  },
  ratingText: {
    marginLeft: 6,
    fontSize: 16,
    fontWeight: "600",
  },
  section: {
    marginBottom: 16,
  },
  sectionRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  sectionText: {
    marginLeft: 10,
    fontSize: 15,
    flex: 1,
  },
  hoursDetail: {
    marginLeft: 30,
    marginTop: 4,
    fontSize: 14,
    color: "#6c6c6c",
  },
  directionsBtn: {
    marginTop: 20,
    borderRadius: 10,
  },
  btnContent: {
    height: 50,
  },
});

export default RestaurantDetailsScreen;


import React, { useState, useEffect, useRef } from "react";
import { View, StyleSheet, TouchableOpacity, Image, Animated, Dimensions, Linking, Platform, PanResponder } from "react-native";
import { Text, IconButton, Button, Chip } from "react-native-paper";
import MapView, { Marker, PROVIDER_GOOGLE } from "react-native-maps";
import * as Location from "expo-location";
import { nearbySearch, placeDetails } from "../services/placesService";
import { getFavorites, isFavorite, saveFavorite, removeFavorite } from "../services/storage";
import MaterialCommunityIcons from "react-native-vector-icons/MaterialCommunityIcons";

const { height: SCREEN_HEIGHT } = Dimensions.get("window");
const BOTTOM_SHEET_MAX_HEIGHT = SCREEN_HEIGHT * 0.45;
const BOTTOM_SHEET_MIN_HEIGHT = 100;

export default function MapScreen({ navigation, route }) {
  const [userLocation, setUserLocation] = useState(null);
  const [restaurants, setRestaurants] = useState([]);
  const [selectedRestaurant, setSelectedRestaurant] = useState(null);
  const [restaurantDetails, setRestaurantDetails] = useState(null);
  const [favoritesSet, setFavoritesSet] = useState({});
  const [is3DView, setIs3DView] = useState(false);
  const [mapType, setMapType] = useState("standard"); 
  const mapRef = useRef(null);
  const bottomSheetAnim = useRef(new Animated.Value(BOTTOM_SHEET_MIN_HEIGHT)).current;
  const panY = useRef(new Animated.Value(0)).current;

  
  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: (_, gestureState) => {
        
        return Math.abs(gestureState.dy) > 10;
      },
      onPanResponderMove: (_, gestureState) => {
        
        if (gestureState.dy > 0) {
          panY.setValue(gestureState.dy);
        }
      },
      onPanResponderRelease: (_, gestureState) => {
        
        if (gestureState.dy > 100) {
          closeBottomSheet();
        } else {
          
          Animated.spring(panY, {
            toValue: 0,
            useNativeDriver: false,
          }).start();
        }
      },
    })
  ).current;

  useEffect(() => {
    loadFavoritesSet();
    
    if (route.params?.restaurants && route.params?.location) {
      setRestaurants(route.params.restaurants);
      setUserLocation({
        latitude: route.params.location.latitude,
        longitude: route.params.location.longitude,
      });
    } else {
      
      fetchLocationAndRestaurants();
    }
  }, [route.params]);

  async function loadFavoritesSet() {
    const list = await getFavorites();
    const set = {};
    list.forEach((r) => (set[r.place_id] = true));
    setFavoritesSet(set);
  }

  async function fetchLocationAndRestaurants() {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") return;

      const pos = await Location.getCurrentPositionAsync({});
      setUserLocation({
        latitude: pos.coords.latitude,
        longitude: pos.coords.longitude,
      });

      const results = await nearbySearch(pos.coords.latitude, pos.coords.longitude, 3000);
      setRestaurants(results.map(r => ({ ...r, dietary: [] })));
    } catch (e) {
      console.error(e);
    }
  }

  function handleMarkerPress(restaurant) {
    setSelectedRestaurant(restaurant);
    setRestaurantDetails(null); 
    fetchRestaurantDetails(restaurant.place_id);
    
    
    Animated.spring(bottomSheetAnim, {
      toValue: BOTTOM_SHEET_MAX_HEIGHT,
      useNativeDriver: false,
      bounciness: 4,
    }).start();

    
    if (mapRef.current && restaurant.location) {
      mapRef.current.animateToRegion({
        latitude: restaurant.location.lat,
        longitude: restaurant.location.lng,
        latitudeDelta: 0.02,
        longitudeDelta: 0.02,
      }, 500);
    }
  }

  async function fetchRestaurantDetails(place_id) {
    try {
      const details = await placeDetails(place_id);
      setRestaurantDetails(details);
    } catch (e) {
      console.error("Failed to fetch restaurant details:", e);
    }
  }

  function closeBottomSheet() {
    Animated.spring(bottomSheetAnim, {
      toValue: BOTTOM_SHEET_MIN_HEIGHT,
      useNativeDriver: false,
    }).start(() => {
      setSelectedRestaurant(null);
      setRestaurantDetails(null);
    });
    
    panY.setValue(0);
  }

  function navigateToDetails() {
    if (selectedRestaurant) {
      navigation.navigate("Details", { place_id: selectedRestaurant.place_id });
    }
  }

  async function handleFavoriteToggle() {
    if (!selectedRestaurant) return;
    
    const fav = await isFavorite(selectedRestaurant.place_id);
    if (fav) {
      await removeFavorite(selectedRestaurant.place_id);
    } else {
      const toSave = {
        place_id: selectedRestaurant.place_id,
        name: selectedRestaurant.name,
        rating: selectedRestaurant.rating,
        address: selectedRestaurant.vicinity,
        dietary: selectedRestaurant.dietary || [],
        photoUrl: selectedRestaurant.photoUrl
      };
      await saveFavorite(toSave);
    }
    await loadFavoritesSet();
  }

  function openDirections() {
    if (!selectedRestaurant || !selectedRestaurant.location) return;
    
    const { lat, lng } = selectedRestaurant.location;
    const scheme = Platform.select({
      ios: 'maps:',
      android: 'geo:'
    });
    
    const url = Platform.select({
      ios: `maps:?q=${encodeURIComponent(selectedRestaurant.name)}&ll=${lat},${lng}`,
      android: `geo:${lat},${lng}?q=${encodeURIComponent(selectedRestaurant.name)}`
    });

    Linking.canOpenURL(url).then(supported => {
      if (supported) {
        Linking.openURL(url);
      } else {
        
        Linking.openURL(`https://www.google.com/maps/search/?api=1&query=${lat},${lng}`);
      }
    });
  }

  function getOpeningHoursText() {
    if (!restaurantDetails?.opening_hours) {
      return null;
    }

    const { open_now, weekday_text } = restaurantDetails.opening_hours;
    
    
    const today = new Date().getDay(); 
    const todayHours = weekday_text ? weekday_text[today === 0 ? 6 : today - 1] : null;
    
    if (todayHours) {
      
      const hoursOnly = todayHours.split(': ')[1] || todayHours;
      return {
        isOpen: open_now,
        text: hoursOnly
      };
    }
    
    return {
      isOpen: open_now,
      text: open_now ? "Open now" : "Closed"
    };
  }

  function toggle3DView() {
    setIs3DView(!is3DView);
    if (mapRef.current && userLocation) {
      mapRef.current.animateCamera({
        center: {
          latitude: userLocation.latitude,
          longitude: userLocation.longitude,
        },
        pitch: is3DView ? 0 : 60, 
        heading: is3DView ? 0 : 0,
        altitude: 1000,
        zoom: 16,
      }, { duration: 500 });
    }
  }

  function toggleMapType() {
    
    if (mapType === "standard") {
      setMapType("satellite");
    } else if (mapType === "satellite") {
      setMapType("hybrid");
    } else {
      setMapType("standard");
    }
  }

  function getMapTypeIcon() {
    if (mapType === "standard") return "map";
    if (mapType === "satellite") return "satellite-variant";
    return "layers";
  }

  return (
    <View style={styles.container}>
      {userLocation ? (
        <MapView
          ref={mapRef}
          style={styles.map}
          provider={PROVIDER_GOOGLE}
          mapType={mapType}
          initialRegion={{
            latitude: userLocation.latitude,
            longitude: userLocation.longitude,
            latitudeDelta: 0.05,
            longitudeDelta: 0.05,
          }}
          showsUserLocation
          showsMyLocationButton
          showsBuildings={true}
          showsIndoors={true}
          pitchEnabled={true}
          rotateEnabled={true}
        >
          {restaurants.map((restaurant) => {
            if (!restaurant.location) return null;
            return (
              <Marker
                key={restaurant.place_id}
                coordinate={{
                  latitude: restaurant.location.lat,
                  longitude: restaurant.location.lng,
                }}
                onPress={() => handleMarkerPress(restaurant)}
                pinColor="#0f9b45"
              >
                <View style={styles.markerContainer}>
                  <MaterialCommunityIcons 
                  name="silverware-fork-knife" 
                  size={20} 
                  color="#fff" />
                </View>
              </Marker>
            );
          })}
        </MapView>
      ) : (
        <View style={styles.loadingContainer}>
          <MaterialCommunityIcons 
          name="map-marker" 
          size={48} 
          color="#0f9b45" />
          <Text style={styles.loadingText}>Loading map...</Text>
        </View>
      )}

     
      {userLocation && (
        <>
          <TouchableOpacity
            style={styles.recenterBtn}
            onPress={() => {
              mapRef.current?.animateToRegion({
                latitude: userLocation.latitude,
                longitude: userLocation.longitude,
                latitudeDelta: 0.05,
                longitudeDelta: 0.05,
              }, 500);
            }}
          >
            <MaterialCommunityIcons name="crosshairs-gps" size={24} color="#0f9b45" />
          </TouchableOpacity>

         
          <TouchableOpacity
            style={styles.view3DBtn}
            onPress={toggle3DView}
          >
            <MaterialCommunityIcons 
              name={is3DView ? "rotate-3d" : "rotate-3d-variant"} 
              size={24} 
              color={is3DView ? "#0f9b45" : "#6c6c6c"} 
            />
          </TouchableOpacity>

          
          <TouchableOpacity
            style={styles.mapTypeBtn}
            onPress={toggleMapType}
          >
            <MaterialCommunityIcons 
              name={getMapTypeIcon()} 
              size={24} 
              color="#0f9b45" 
            />
          </TouchableOpacity>
        </>
      )}

      {/* Bottom Sheet */}
      <Animated.View style={[
        styles.bottomSheet, 
        { 
          height: bottomSheetAnim,
          transform: [{ translateY: panY }]
        }
      ]}>
        {selectedRestaurant ? (
          <View style={styles.detailsContainer}>
            <View {...panResponder.panHandlers} style={styles.dragHandle}>
              <View style={styles.dragBar} />
            </View>

            <View style={styles.detailsContent}>
              {selectedRestaurant.photoUrl && (
                <Image
                  source={{ uri: selectedRestaurant.photoUrl }}
                  style={styles.restaurantImage}
                />
              )}

              <View style={styles.detailsHeader}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.restaurantName}>{selectedRestaurant.name}</Text>
                  {selectedRestaurant.rating && (
                    <View style={styles.ratingRow}>
                      <MaterialCommunityIcons name="star" size={16} color="#ffa500" />
                      <Text style={styles.ratingText}>{selectedRestaurant.rating}</Text>
                      <Text style={styles.categoryText}>• Restaurant</Text>
                    </View>
                  )}
                </View>
                <IconButton
                  icon={favoritesSet[selectedRestaurant.place_id] ? "heart" : "heart-outline"}
                  size={24}
                  onPress={handleFavoriteToggle}
                  iconColor="#d32f2f"
                />
              </View>

              {selectedRestaurant.dietary && selectedRestaurant.dietary.length > 0 && (
                <View style={styles.dietarySection}>
                  <Text style={styles.sectionTitle}>Dietary Options</Text>
                  <View style={styles.dietaryChips}>
                    {selectedRestaurant.dietary.map((tag, idx) => (
                      <Chip
                        key={idx}
                        mode="flat"
                        style={[styles.dietChip, tag === "Vegetarian" && styles.vegChip, tag === "Nut Free" && styles.nutFreeChip]}
                        textStyle={styles.dietChipText}
                        icon={() => (
                          <MaterialCommunityIcons
                            name={tag === "Vegetarian" ? "leaf" : "shield-alert"}
                            size={14}
                            color={tag === "Vegetarian" ? "#0f9b45" : "#d32f2f"}
                          />
                        )}
                      >
                        {tag}
                      </Chip>
                    ))}
                  </View>
                </View>
              )}

              {selectedRestaurant.vicinity && (
                <View style={styles.addressSection}>
                  <MaterialCommunityIcons name="map-marker" size={18} color="#6c6c6c" />
                  <Text style={styles.addressText}>{selectedRestaurant.vicinity}</Text>
                </View>
              )}

              {(() => {
                const hoursInfo = getOpeningHoursText();
                if (hoursInfo) {
                  return (
                    <View style={styles.hoursSection}>
                      <MaterialCommunityIcons 
                        name="clock-outline" 
                        size={18} 
                        color={hoursInfo.isOpen ? "#0f9b45" : "#d32f2f"} 
                      />
                      <Text style={[
                        styles.hoursText,
                        { color: hoursInfo.isOpen ? "#0f9b45" : "#d32f2f" }
                      ]}>
                        {hoursInfo.isOpen ? "Open" : "Closed"} • {hoursInfo.text}
                      </Text>
                    </View>
                  );
                }
                return null;
              })()}

              <View style={styles.actionButtons}>
                <Button
                  mode="contained"
                  buttonColor="#0f9b45"
                  style={styles.directionsBtn}
                  contentStyle={styles.btnContent}
                  onPress={openDirections}
                >
                  Get Directions
                </Button>
                <Button
                  mode="outlined"
                  style={styles.callBtn}
                  contentStyle={styles.btnContent}
                  textColor="#333"
                  onPress={navigateToDetails}
                >
                  View Details
                </Button>
              </View>
            </View>
          </View>
        ) : (
          <View style={styles.summaryContainer}>
            <View style={styles.summaryContent}>
              <Text style={styles.summaryText}>Tap a pin to view details</Text>
              <Text style={styles.restaurantCount}>{restaurants.length} restaurants found nearby</Text>
            </View>
          </View>
        )}
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  map: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#f7fdf7",
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: "#0f9b45",
  },
  markerContainer: {
    backgroundColor: "#0f9b45",
    padding: 8,
    borderRadius: 20,
    borderWidth: 3,
    borderColor: "#fff",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 5,
  },
  recenterBtn: {
    position: "absolute",
    top: 60,
    right: 16,
    backgroundColor: "#fff",
    padding: 12,
    borderRadius: 30,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 4,
  },
  view3DBtn: {
    position: "absolute",
    top: 120,
    right: 16,
    backgroundColor: "#fff",
    padding: 12,
    borderRadius: 30,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 4,
  },
  mapTypeBtn: {
    position: "absolute",
    top: 180,
    right: 16,
    backgroundColor: "#fff",
    padding: 12,
    borderRadius: 30,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 4,
  },
  bottomSheet: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: "#fff",
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: -3 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 10,
  },
  summaryContainer: {
    flex: 1,
    paddingVertical: 20,
    paddingHorizontal: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  summaryContent: {
    alignItems: "center",
  },
  summaryText: {
    fontSize: 14,
    color: "#6c6c6c",
  },
  restaurantCount: {
    marginTop: 4,
    fontSize: 16,
    fontWeight: "600",
    color: "#0f9b45",
  },
  detailsContainer: {
    flex: 1,
  },
  dragHandle: {
    alignItems: "center",
    paddingVertical: 12,
    cursor: "grab",
  },
  dragBar: {
    width: 50,
    height: 5,
    backgroundColor: "#ddd",
    borderRadius: 3,
  },
  detailsContent: {
    flex: 1,
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  restaurantImage: {
    width: "100%",
    height: 160,
    borderRadius: 12,
    marginBottom: 12,
  },
  detailsHeader: {
    flexDirection: "row",
    alignItems: "flex-start",
    marginBottom: 12,
  },
  restaurantName: {
    fontSize: 20,
    fontWeight: "700",
    color: "#333",
    marginBottom: 4,
  },
  ratingRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  ratingText: {
    marginLeft: 4,
    fontSize: 14,
    fontWeight: "600",
    color: "#333",
  },
  categoryText: {
    marginLeft: 6,
    fontSize: 14,
    color: "#6c6c6c",
  },
  dietarySection: {
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: "600",
    color: "#333",
    marginBottom: 8,
  },
  dietaryChips: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  dietChip: {
    backgroundColor: "#e8f9ee",
  },
  vegChip: {
    backgroundColor: "#e8f9ee",
  },
  nutFreeChip: {
    backgroundColor: "#ffebee",
  },
  dietChipText: {
    fontSize: 12,
    fontWeight: "500",
  },
  addressSection: {
    flexDirection: "row",
    alignItems: "flex-start",
    marginBottom: 10,
  },
  addressText: {
    marginLeft: 8,
    fontSize: 14,
    color: "#333",
    flex: 1,
  },
  hoursSection: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 16,
  },
  hoursText: {
    marginLeft: 8,
    fontSize: 14,
    color: "#0f9b45",
    fontWeight: "500",
  },
  actionButtons: {
    flexDirection: "row",
    gap: 10,
  },
  directionsBtn: {
    flex: 1,
    borderRadius: 10,
  },
  callBtn: {
    flex: 1,
    borderRadius: 10,
    borderColor: "#ddd",
  },
  btnContent: {
    height: 48,
  },
});

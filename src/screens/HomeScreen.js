import React, { useState, useEffect } from "react";
import { View, ScrollView, StyleSheet, RefreshControl, Image } from "react-native";
import { Text, Button, Title, ActivityIndicator } from "react-native-paper";
import MaterialCommunityIcons from "react-native-vector-icons/MaterialCommunityIcons";
import DietaryChip from "../components/DietaryChip";
import RestaurantCard from "../components/RestaurantCard";
import * as Location from "expo-location";
import { nearbySearch } from "../services/placesService";
import { getFavorites, isFavorite, saveFavorite, removeFavorite } from "../services/storage";

const FILTERS = [
  { key: "gluten_free", label: "Gluten-Free", icon: "food-off" },
  { key: "vegan", label: "Vegan", icon: "leaf" },
  { key: "vegetarian", label: "Vegetarian", icon: "food-apple" },
  { key: "nut_free", label: "Nut-Free", icon: "alert-circle" }
];

export default function HomeScreen({ navigation }) {
  const [filters, setFilters] = useState({});
  const [loading, setLoading] = useState(false);
  const [restaurants, setRestaurants] = useState([]);
  const [location, setLocation] = useState(null);
  const [error, setError] = useState(null);
  const [refreshing, setRefreshing] = useState(false);
  const [favoritesSet, setFavoritesSet] = useState({});

  useEffect(() => {
    loadFavoritesSet();
  }, []);

  async function loadFavoritesSet() {
    const list = await getFavorites();
    const set = {};
    list.forEach((r) => (set[r.place_id] = true));
    setFavoritesSet(set);
  }

  function toggleFilter(key) {
    setFilters((prev) => ({ ...prev, [key]: !prev[key] }));
  }

  async function findNearby() {
    setError(null);
    setLoading(true);
    try {
      let { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        setError("Location permission denied. Please enable location in settings.");
        setLoading(false);
        return;
      }
      const loc = await Location.getCurrentPositionAsync({});
      setLocation(loc.coords);
      
      
      const activeFilters = Object.keys(filters).filter((k) => filters[k]);
      let allResults = [];
      
      if (activeFilters.length === 0) {
        
        const results = await nearbySearch(loc.coords.latitude, loc.coords.longitude, 3000);
        allResults = results.map((r) => ({
          ...r,
          dietary: inferDietaryFromNameAndTypes(r)
        }));
      } else {
        
        const searchPromises = activeFilters.map((filterKey) => {
          const keyword = getKeywordForFilter(filterKey);
          return nearbySearch(loc.coords.latitude, loc.coords.longitude, 3000, keyword);
        });
        
        const resultsArrays = await Promise.all(searchPromises);
        
        
        const uniqueMap = {};
        resultsArrays.forEach((results) => {
          results.forEach((r) => {
            if (!uniqueMap[r.place_id]) {
              uniqueMap[r.place_id] = {
                ...r,
                dietary: inferDietaryFromNameAndTypes(r)
              };
            }
          });
        });
        
        allResults = Object.values(uniqueMap);
      }
      
      setRestaurants(allResults);
    } catch (e) {
      console.error(e);
      setError("Failed to fetch nearby restaurants. Please check your internet connection.");
    } finally {
      setLoading(false);
    }
  }

  function getKeywordForFilter(filterKey) {
    const keywordMap = {
      vegan: "vegan",
      vegetarian: "vegetarian",
      gluten_free: "gluten free",
      nut_free: "nut free allergy friendly"
    };
    return keywordMap[filterKey] || "";
  }

  function inferDietaryFromNameAndTypes(r) {
    
    const name = (r.name || "").toLowerCase();
    const types = (r.types || []).join(" ").toLowerCase();
    const tags = [];
    
    
    if (name.includes("vegan") || types.includes("vegan") || 
        name.includes("plant-based") || name.includes("plant based")) {
      tags.push("Vegan");
    }
    
   
    if (name.includes("vegetarian") || types.includes("vegetarian") ||
        tags.includes("Vegan")) { 
      tags.push("Vegetarian");
    }
    
    
    if (name.includes("gluten") || name.includes("gluten-free") || 
        name.includes("gluten free") || name.includes("celiac")) {
      tags.push("Gluten Free");
    }
    
   
    if (name.includes("nut free") || name.includes("nut-free") ||
        name.includes("allergy") || name.includes("allergen")) {
      tags.push("Nut Free");
    }
    
    return tags;
  }

  async function onFavoriteToggle(restaurant) {
    const fav = await isFavorite(restaurant.place_id);
    if (fav) {
      await removeFavorite(restaurant.place_id);
    } else {
      const toSave = {
        place_id: restaurant.place_id,
        name: restaurant.name,
        rating: restaurant.rating,
        address: restaurant.vicinity,
        dietary: restaurant.dietary,
        photoUrl: restaurant.photoUrl
      };
      await saveFavorite(toSave);
    }
    await loadFavoritesSet();
  }

  return (
    <ScrollView 
    contentContainerStyle={styles.scrollContainer} 
    refreshControl={<RefreshControl refreshing={refreshing} 
    onRefresh={() => { setRefreshing(true); findNearby().finally(()=>setRefreshing(false)); }} />}>
      <View style={styles.header}>
        <Image 
          source={require("../../assets/SafeBite-logo.png")} 
          style={styles.logo}
          resizeMode="contain"
        />
        <Text style={styles.tagline}>Find restaurants that match your dietary needs</Text>
      </View>

      <Title style={styles.sectionTitle}>Dietary Preferences</Title>
      <View style={styles.chipsGrid}>
        {FILTERS.map((f) => (
          <DietaryChip key={f.key} label={f.label} icon={f.icon} selected={!!filters[f.key]} onPress={() => toggleFilter(f.key)} />
        ))}
      </View>

      {Object.keys(filters).filter(k => filters[k]).length > 0 && (
        <View style={styles.activeFiltersWrap}>
          <Text style={styles.activeFiltersText}>Active filters: 
            {Object.keys(filters)
            .filter(k=>filters[k])
            .map(k=>FILTERS
            .find(f=>f.key===k).label)
            .join(", ")}
            </Text>
        </View>
      )}

      <Button 
      mode="contained" 
      contentStyle={styles.findBtnContent} 
      style={styles.findBtn} 
      onPress={findNearby} 
      buttonColor="#0f9b45">
        Find Nearby Restaurants
      </Button>

      {loading && (
        <View style={styles.loadingContainer}>
          <ActivityIndicator 
          size="large" 
          color="#0f9b45" 
          />
          <Text style={styles.loadingText}>Searching for restaurants...</Text>
        </View>
      )}

      {error && (
        <View style={styles.errorContainer}>
          <MaterialCommunityIcons 
          name="alert-circle" 
          size={24} 
          color="#d32f2f" />
          <Text style={styles.errorText}>{error}</Text>
        </View>
      )}

      <View style={{ marginTop: 16 }}>
        {restaurants.length === 0 && !loading && !error && location === null ? (
          <View style={styles.emptyState}>
            <MaterialCommunityIcons name="silverware-fork-knife" size={48} color="#c4c4c4" />
            <Text style={styles.emptyTitle}>Ready to find restaurants?</Text>
            <Text style={styles.emptySubtitle}>Select your dietary preferences and press the button above</Text>
          </View>
        ) : restaurants.length === 0 && !loading && !error && location !== null ? (
          <View style={styles.emptyState}>
            <MaterialCommunityIcons name="map-marker-off" size={48} color="#c4c4c4" />
            <Text style={styles.emptyTitle}>No restaurants found</Text>
            <Text style={styles.emptySubtitle}>Try adjusting your filters or search in a different area</Text>
          </View>
        ) : restaurants.length > 0 ? (
          <>
            <View style={styles.resultsHeader}>
              <Text style={styles.resultsCount}>{restaurants.length} restaurant{restaurants.length !== 1 ? 's' : ''} found nearby</Text>
              <Button
                mode="outlined"
                icon="map-marker"
                onPress={() => navigation.navigate("MapTab", { screen: "Map", params: { restaurants, location, filters } })}
                style={styles.viewMapBtn}
                contentStyle={styles.viewMapBtnContent}
                textColor="#0f9b45"
              >
                View on Map
              </Button>
            </View>
            {restaurants.map((r) => (
              <RestaurantCard
                key={r.place_id}
                restaurant={r}
                onPress={() => navigation.navigate("Details", { place_id: r.place_id })}
                onFavoriteToggle={() => onFavoriteToggle(r)}
                isFavorite={!!favoritesSet[r.place_id]}
              />
            ))}
          </>
        ) : null}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scrollContainer: {
    padding: 16,
    paddingTop: 60,
    paddingBottom: 36,
    backgroundColor: "#f7fdf7",
  },
  header: {
    backgroundColor: "#f3fcf5",
    padding: 18,
    borderRadius: 12,
    marginBottom: 22,
  },
  logo: {
    width: 200,
    height: 50,
    marginBottom: 8,
    alignSelf: "center",
  },
  tagline: {
    marginTop: 6,
    color: "#6a6a6a",
    fontSize: 14,
    textAlign: "center",
  },
  sectionTitle: {
    marginTop: 2,
    marginBottom: 12,
    fontSize: 20,
    fontWeight: "600",
  },
  chipsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },
  activeFiltersWrap: {
    marginTop: 12,
    marginBottom: 4,
    padding: 10,
    backgroundColor: "#e8f9ee",
    borderRadius: 8,
    borderLeftWidth: 3,
    borderLeftColor: "#0f9b45",
  },
  activeFiltersText: {
    color: "#0f9b45",
    fontSize: 13,
    fontWeight: "500",
  },
  findBtn: {
    marginTop: 24,
    borderRadius: 28,
    alignSelf: "stretch",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.12,
    shadowRadius: 8,
    elevation: 4,
  },
  findBtnContent: {
    height: 56,
  },
  loadingContainer: {
    marginTop: 24,
    alignItems: "center",
    paddingVertical: 20,
  },
  loadingText: {
    marginTop: 12,
    color: "#0f9b45",
    fontSize: 15,
    fontWeight: "500",
  },
  errorContainer: {
    marginTop: 16,
    padding: 16,
    backgroundColor: "#ffebee",
    borderRadius: 8,
    flexDirection: "row",
    alignItems: "center",
    borderLeftWidth: 3,
    borderLeftColor: "#d32f2f",
  },
  errorText: {
    color: "#d32f2f",
    marginLeft: 10,
    flex: 1,
    fontSize: 14,
  },
  emptyState: {
    alignItems: "center",
    paddingVertical: 40,
    paddingHorizontal: 20,
  },
  emptyTitle: {
    marginTop: 16,
    fontSize: 18,
    fontWeight: "600",
    color: "#333",
    textAlign: "center",
  },
  emptySubtitle: {
    marginTop: 8,
    fontSize: 14,
    color: "#6c6c6c",
    textAlign: "center",
    lineHeight: 20,
  },
  resultsHeader: {
    marginBottom: 16,
    padding: 12,
    backgroundColor: "#fff",
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#e8f9ee",
  },
  resultsCount: {
    fontSize: 15,
    fontWeight: "600",
    color: "#0f9b45",
    marginBottom: 10,
  },
  viewMapBtn: {
    borderColor: "#0f9b45",
    borderWidth: 1.5,
  },
  viewMapBtnContent: {
    height: 44,
  },
});

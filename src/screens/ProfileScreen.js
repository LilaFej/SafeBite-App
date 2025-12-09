import React, { useEffect, useState } from "react";
import { View, FlatList, StyleSheet, ScrollView, Alert } from "react-native";
import { Title, Avatar, Paragraph, Button, Card, ActivityIndicator, Text } from "react-native-paper";
import { getFavorites, removeFavorite } from "../services/storage";
import RestaurantCard from "../components/RestaurantCard";
import MaterialCommunityIcons from "react-native-vector-icons/MaterialCommunityIcons";
import { auth } from "../services/firebaseConfig";
import { signOut } from "firebase/auth";

export default function ProfileScreen({ navigation }) {
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(false);
  const [userName, setUserName] = useState("My Profile");

  useEffect(() => {
    load();
    loadUserInfo();
    const unsubscribe = navigation.addListener('focus', () => {
      load();
      loadUserInfo();
    });
    return unsubscribe;
  }, []);

  function loadUserInfo() {
    try {
      const user = auth.currentUser;
      if (user) {
        
        const displayName = user.displayName || user.email.split('@')[0];
        setUserName(`${displayName}'s Profile`);
      }
    } catch (e) {
      console.error("Failed to load user info:", e);
    }
  }

  async function load() {
    setLoading(true);
    const list = await getFavorites();
    setFavorites(list);
    setLoading(false);
  }

  async function onRemove(place_id) {
    await removeFavorite(place_id);
    await load();
  }

  async function handleLogout() {
    try {
      await signOut(auth);
      
    } catch (e) {
      console.error("Failed to logout:", e);
      Alert.alert("Error", "Failed to log out. Please try again.");
    }
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
    
      <View style={styles.header}>
        <View style={styles.avatarContainer}>
          <MaterialCommunityIcons 
          name="heart" 
          size={32} 
          color="#0f9b45" />
        </View>
        <View style={styles.headerInfo}>
          <Title style={styles.profileTitle}>{userName}</Title>
          <Text style={styles.savedCount}>{favorites.length} saved restaurant{favorites.length !== 1 ? 's' : ''}</Text>
        </View>
      </View>

     
      <View style={styles.section}>
        <Button 
          mode="outlined" 
          onPress={handleLogout}
          icon="logout"
          style={styles.logoutButton}
          labelStyle={styles.logoutButtonLabel}
        >
          Log Out
        </Button>
      </View>

     
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Saved Restaurants</Text>
        
        {loading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#0f9b45" />
          </View>
        ) : favorites.length === 0 ? (
          <View style={styles.emptyState}>
            <View style={styles.emptyIconContainer}>
              <MaterialCommunityIcons name="heart-outline" size={64} color="#c4c4c4" />
            </View>
            <Text style={styles.emptyTitle}>No favorites yet</Text>
            <Text style={styles.emptySubtitle}>Start exploring and save your favorite restaurants!</Text>
          </View>
        ) : (
          <View style={styles.favoritesList}>
            {favorites.map((item) => (
              <RestaurantCard
                key={item.place_id}
                restaurant={item}
                onPress={() => navigation.navigate("Details", { place_id: item.place_id })}
                onFavoriteToggle={() => onRemove(item.place_id)}
                isFavorite={true}
              />
            ))}
          </View>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f7fdf7",
  },
  contentContainer: {
    paddingBottom: 40,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    padding: 20,
    paddingTop: 60,
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderBottomColor: "#f0f0f0",
  },
  avatarContainer: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: "#e8f9ee",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 16,
  },
  headerInfo: {
    flex: 1,
  },
  profileTitle: {
    fontSize: 24,
    fontWeight: "700",
    color: "#333",
    marginBottom: 4,
  },
  savedCount: {
    fontSize: 14,
    color: "#6c6c6c",
  },
  section: {
    marginTop: 8,
    paddingHorizontal: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: "#333",
    marginTop: 16,
    marginBottom: 16,
  },
  loadingContainer: {
    paddingVertical: 40,
    alignItems: "center",
  },
  emptyState: {
    alignItems: "center",
    paddingVertical: 60,
    paddingHorizontal: 30,
    backgroundColor: "#fff",
    borderRadius: 16,
    marginTop: 20,
  },
  emptyIconContainer: {
    marginBottom: 20,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: "600",
    color: "#333",
    marginBottom: 8,
    textAlign: "center",
  },
  emptySubtitle: {
    fontSize: 15,
    color: "#6c6c6c",
    textAlign: "center",
    lineHeight: 22,
  },
  favoritesList: {
    marginTop: 8,
  },
  logoutButton: {
    marginTop: 20,
    borderColor: "#d32f2f",
    borderWidth: 1.5,
  },
  logoutButtonLabel: {
    color: "#d32f2f",
    fontSize: 15,
    fontWeight: "600",
  },
});

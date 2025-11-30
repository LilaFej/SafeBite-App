import React from "react";
import { View, Image, StyleSheet, TouchableOpacity } from "react-native";
import { Text, IconButton } from "react-native-paper";
import MaterialCommunityIcons from "react-native-vector-icons/MaterialCommunityIcons";
import config from "../../config";

const RestaurantCard = ({ restaurant, onPress, onFavoriteToggle, isFavorite }) => {
  let imageUri = null;

  if (restaurant?.photos?.length > 0) {
    const photoRef = restaurant.photos[0].photo_reference;
    imageUri = `https://maps.googleapis.com/maps/api/place/photo?maxwidth=800&photo_reference=${photoRef}&key=${config.GOOGLE_PLACES_API_KEY}`;
  } else if (restaurant.photoUrl) {
    imageUri = restaurant.photoUrl;
  }

  return (
    <TouchableOpacity onPress={onPress} style={styles.card} activeOpacity={0.8}>
      <Image
        source={{
          uri: imageUri || "https://via.placeholder.com/800x500?text=No+Image"
        }}
        style={styles.image}
      />
      
      {onFavoriteToggle && (
        <TouchableOpacity 
          style={styles.favoriteBtn}
          onPress={(e) => {
            e.stopPropagation();
            onFavoriteToggle();
          }}
        >
          <MaterialCommunityIcons 
            name={isFavorite ? "heart" : "heart-outline"} 
            size={24} 
            color={isFavorite ? "#d32f2f" : "#fff"} 
          />
        </TouchableOpacity>
      )}

      <View style={styles.content}>
        <Text 
        style={styles.name} 
        numberOfLines={1}>
          {restaurant.name}
          </Text>

        <View style={styles.detailsRow}>
          {restaurant.rating && (
            <View style={styles.ratingContainer}>
              <MaterialCommunityIcons name="star" size={16} color="#ffa500" />
              <Text style={styles.rating}>{restaurant.rating} / 5</Text>
            </View>
          )}
        </View>

        {(restaurant.address || restaurant.vicinity) && (
          <View style={styles.addressRow}>
            <MaterialCommunityIcons 
            name="map-marker" 
            size={14} 
            olor="#6c6c6c" />
            <Text style={styles.address} numberOfLines={1}>
              {restaurant.address || restaurant.vicinity}
            </Text>
          </View>
        )}

        {restaurant.dietary && restaurant.dietary.length > 0 && (
          <View style={styles.tagsRow}>
            {restaurant.dietary.slice(0, 2).map((tag, idx) => (
              <View key={idx} style={styles.tag}>
                <Text style={styles.tagText}>{tag}</Text>
              </View>
            ))}
          </View>
        )}
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#fff",
    borderRadius: 16,
    marginBottom: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
    overflow: "hidden",
  },
  image: {
    width: "100%",
    height: 200,
    backgroundColor: "#f0f0f0",
  },
  favoriteBtn: {
    position: "absolute",
    top: 12,
    right: 12,
    backgroundColor: "rgba(0, 0, 0, 0.3)",
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
    zIndex: 10,
  },
  content: {
    padding: 14,
  },
  name: {
    fontSize: 18,
    fontWeight: "700",
    color: "#333",
    marginBottom: 6,
  },
  detailsRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 6,
  },
  ratingContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  rating: {
    marginLeft: 4,
    fontSize: 14,
    fontWeight: "600",
    color: "#333",
  },
  addressRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
  },
  address: {
    marginLeft: 4,
    fontSize: 13,
    color: "#6c6c6c",
    flex: 1,
  },
  tagsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
    marginTop: 4,
  },
  tag: {
    backgroundColor: "#e8f9ee",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  tagText: {
    fontSize: 11,
    fontWeight: "600",
    color: "#0f9b45",
  },
});

export default RestaurantCard;

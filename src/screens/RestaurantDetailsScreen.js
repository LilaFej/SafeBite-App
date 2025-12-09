import React, { useState, useEffect } from "react";
import { View, ScrollView, Image, StyleSheet, ActivityIndicator, Linking, Platform, Alert } from "react-native";
import { Title, Paragraph, IconButton, Button, Chip, Text, Divider } from "react-native-paper";
import { placeDetails } from "../services/placesService";
import { isFavorite, saveFavorite, removeFavorite } from "../services/storage";
import { getRestaurantReviews, saveReview, deleteReview, getUserReview } from "../services/reviewsService";
import MaterialCommunityIcons from "react-native-vector-icons/MaterialCommunityIcons";
import AddReviewModal from "../components/AddReviewModal";

const RestaurantDetailsScreen = ({ route }) => {
  const { place_id } = route.params;
  const [restaurant, setRestaurant] = useState(null);
  const [loading, setLoading] = useState(true);
  const [fav, setFav] = useState(false);
  const [reviews, setReviews] = useState([]);
  const [userReview, setUserReview] = useState(null);
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [reviewsLoading, setReviewsLoading] = useState(false);

  useEffect(() => {
    loadRestaurantDetails();
    checkFavoriteStatus();
    loadReviews();
  }, [place_id]);

  async function loadReviews() {
    setReviewsLoading(true);
    const allReviews = await getRestaurantReviews(place_id);
    setReviews(allReviews);
    const currentUserReview = await getUserReview(place_id);
    setUserReview(currentUserReview);
    setReviewsLoading(false);
  }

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

  async function handleSubmitReview(rating, reviewText) {
    try {
      await saveReview(place_id, rating, reviewText);
      await loadReviews();
      Alert.alert("Success", "Your review has been posted!");
    } catch (error) {
      Alert.alert("Error", "Failed to post review. Please try again.");
    }
  }

  async function handleDeleteReview() {
    Alert.alert(
      "Delete Review",
      "Are you sure you want to delete your review?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            try {
              await deleteReview(place_id);
              await loadReviews();
            } catch (error) {
              Alert.alert("Error", "Failed to delete review.");
            }
          }
        }
      ]
    );
  }

  function calculateAverageRating() {
    if (reviews.length === 0) return null;
    const sum = reviews.reduce((acc, review) => acc + review.rating, 0);
    return (sum / reviews.length).toFixed(1);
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

      {/* Reviews Section */}
      <Divider style={styles.divider} />
      
      <View style={styles.reviewsSection}>
        <View style={styles.reviewsHeader}>
          <Text style={styles.reviewsTitle}>Reviews</Text>
          {reviews.length > 0 && (
            <View style={styles.avgRatingContainer}>
              <MaterialCommunityIcons name="star" size={20} color="#ffa500" />
              <Text style={styles.avgRatingText}>
                {calculateAverageRating()} ({reviews.length})
              </Text>
            </View>
          )}
        </View>

        {/* Add/Edit Review Button */}
        <Button
          mode="outlined"
          icon={userReview ? "pencil" : "plus"}
          onPress={() => setShowReviewModal(true)}
          style={styles.addReviewBtn}
          textColor="#0f9b45"
        >
          {userReview ? "Edit Your Review" : "Write a Review"}
        </Button>

        {/* User's Review */}
        {userReview && (
          <View style={styles.userReviewCard}>
            <View style={styles.reviewHeader}>
              <Text style={styles.reviewAuthor}>Your Review</Text>
              <IconButton
                icon="delete"
                size={20}
                iconColor="#d32f2f"
                onPress={handleDeleteReview}
              />
            </View>
            <View style={styles.starsRow}>
              {[1, 2, 3, 4, 5].map((star) => (
                <MaterialCommunityIcons
                  key={star}
                  name="star"
                  size={16}
                  color={star <= userReview.rating ? "#ffa500" : "#ccc"}
                />
              ))}
            </View>
            {userReview.reviewText && (
              <Text style={styles.reviewText}>{userReview.reviewText}</Text>
            )}
          </View>
        )}

        {/* Other Reviews */}
        {reviews.filter(r => r.userId !== userReview?.userId).map((review) => (
          <View key={review.id} style={styles.reviewCard}>
            <View style={styles.reviewHeader}>
              <Text style={styles.reviewAuthor}>{review.userName}</Text>
              <Text style={styles.reviewDate}>
                {new Date(review.createdAt).toLocaleDateString()}
              </Text>
            </View>
            <View style={styles.starsRow}>
              {[1, 2, 3, 4, 5].map((star) => (
                <MaterialCommunityIcons
                  key={star}
                  name="star"
                  size={16}
                  color={star <= review.rating ? "#ffa500" : "#ccc"}
                />
              ))}
            </View>
            {review.reviewText && (
              <Text style={styles.reviewText}>{review.reviewText}</Text>
            )}
          </View>
        ))}

        {reviews.length === 0 && !reviewsLoading && (
          <Text style={styles.noReviewsText}>No reviews yet. Be the first to review!</Text>
        )}
      </View>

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

      {/* Review Modal */}
      <AddReviewModal
        visible={showReviewModal}
        onClose={() => setShowReviewModal(false)}
        onSubmit={handleSubmitReview}
        existingReview={userReview}
      />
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
  divider: {
    marginVertical: 24,
    backgroundColor: "#e0e0e0",
  },
  reviewsSection: {
    marginBottom: 20,
  },
  reviewsHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  reviewsTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#333",
  },
  avgRatingContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  avgRatingText: {
    marginLeft: 4,
    fontSize: 16,
    fontWeight: "600",
    color: "#333",
  },
  addReviewBtn: {
    marginBottom: 16,
    borderColor: "#0f9b45",
    borderWidth: 1.5,
  },
  userReviewCard: {
    backgroundColor: "#e8f9ee",
    padding: 16,
    borderRadius: 12,
    marginBottom: 16,
    borderLeftWidth: 4,
    borderLeftColor: "#0f9b45",
  },
  reviewCard: {
    backgroundColor: "#fff",
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#f0f0f0",
  },
  reviewHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  reviewAuthor: {
    fontSize: 16,
    fontWeight: "600",
    color: "#333",
  },
  reviewDate: {
    fontSize: 12,
    color: "#999",
  },
  starsRow: {
    flexDirection: "row",
    marginBottom: 8,
  },
  reviewText: {
    fontSize: 14,
    color: "#555",
    lineHeight: 20,
  },
  noReviewsText: {
    textAlign: "center",
    color: "#999",
    fontSize: 14,
    paddingVertical: 20,
  },
});

export default RestaurantDetailsScreen;


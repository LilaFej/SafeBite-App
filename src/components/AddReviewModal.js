import React, { useState } from "react";
import { View, StyleSheet, Modal, TouchableOpacity, ScrollView } from "react-native";
import { Text, TextInput, Button, IconButton } from "react-native-paper";
import MaterialCommunityIcons from "react-native-vector-icons/MaterialCommunityIcons";

export default function AddReviewModal({ visible, onClose, onSubmit, existingReview }) {
  const [rating, setRating] = useState(existingReview?.rating || 0);
  const [reviewText, setReviewText] = useState(existingReview?.reviewText || "");

  function handleSubmit() {
    if (rating === 0) {
      alert("Please select a rating");
      return;
    }
    onSubmit(rating, reviewText);
    onClose();
  }

  function handleClose() {
    setRating(existingReview?.rating || 0);
    setReviewText(existingReview?.reviewText || "");
    onClose();
  }

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={true}
      onRequestClose={handleClose}
    >
      <View style={styles.overlay}>
        <View style={styles.modalContent}>
          <View style={styles.header}>
            <Text style={styles.title}>
              {existingReview ? "Edit Review" : "Write a Review"}
            </Text>
            <IconButton
              icon="close"
              size={24}
              onPress={handleClose}
            />
          </View>

          <ScrollView style={styles.scrollView}>
            
            <Text style={styles.label}>Your Rating</Text>
            <View style={styles.starsContainer}>
              {[1, 2, 3, 4, 5].map((star) => (
                <TouchableOpacity
                  key={star}
                  onPress={() => setRating(star)}
                  style={styles.starButton}
                >
                  <MaterialCommunityIcons
                    name={star <= rating ? "star" : "star-outline"}
                    size={40}
                    color={star <= rating ? "#ffa500" : "#ccc"}
                  />
                </TouchableOpacity>
              ))}
            </View>

          
            <Text style={styles.label}>Your Review (Optional)</Text>
            <TextInput
              mode="outlined"
              value={reviewText}
              onChangeText={setReviewText}
              placeholder="Share your experience..."
              multiline
              numberOfLines={6}
              style={styles.textInput}
              outlineColor="#e0e0e0"
              activeOutlineColor="#0f9b45"
            />

          
            <View style={styles.buttonContainer}>
              <Button
                mode="contained"
                onPress={handleSubmit}
                style={styles.submitButton}
                buttonColor="#0f9b45"
                contentStyle={styles.buttonContent}
              >
                {existingReview ? "Update Review" : "Submit Review"}
              </Button>
              <Button
                mode="outlined"
                onPress={handleClose}
                style={styles.cancelButton}
                textColor="#6c6c6c"
              >
                Cancel
              </Button>
            </View>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "flex-end",
  },
  modalContent: {
    backgroundColor: "#fff",
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingBottom: 40,
    maxHeight: "80%",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: "#f0f0f0",
  },
  title: {
    fontSize: 20,
    fontWeight: "700",
    color: "#333",
  },
  scrollView: {
    paddingHorizontal: 20,
  },
  label: {
    fontSize: 16,
    fontWeight: "600",
    color: "#333",
    marginTop: 20,
    marginBottom: 12,
  },
  starsContainer: {
    flexDirection: "row",
    justifyContent: "center",
    marginBottom: 10,
  },
  starButton: {
    padding: 4,
  },
  textInput: {
    backgroundColor: "#fff",
    marginBottom: 20,
  },
  buttonContainer: {
    marginTop: 10,
  },
  submitButton: {
    borderRadius: 28,
    marginBottom: 12,
  },
  buttonContent: {
    height: 48,
  },
  cancelButton: {
    borderRadius: 28,
    borderColor: "#e0e0e0",
  },
});

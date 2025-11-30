import React, { useState } from "react";
import { View, StyleSheet, KeyboardAvoidingView, Platform, Image } from "react-native";
import { Text, TextInput, Button } from "react-native-paper";
import MaterialCommunityIcons from "react-native-vector-icons/MaterialCommunityIcons";
import AsyncStorage from "@react-native-async-storage/async-storage";

export default function LoginScreen({ navigation }) {
  const [name, setName] = useState("");

  async function handleContinue() {
    if (name.trim()) {
      await AsyncStorage.setItem("userName", name.trim());
    }
    await AsyncStorage.setItem("hasSeenWelcome", "true");
    navigation.replace("MainTabs");
  }

  async function handleSkip() {
    await AsyncStorage.setItem("hasSeenWelcome", "true");
    navigation.replace("MainTabs");
  }

  return (
    <KeyboardAvoidingView 
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <View style={styles.content}>
        
        <View style={styles.header}>
          <Image 
            source={require("../../assets/SafeBite-logo.png")} 
            style={styles.logo}
            resizeMode="contain"
          />
          <Text style={styles.tagline}>Find restaurants that match your dietary needs</Text>
        </View>

       
        <View style={styles.welcomeSection}>
          <Text style={styles.welcomeTitle}>Welcome!</Text>
          <Text style={styles.welcomeSubtitle}>What should we call you?</Text>
        </View>

        
        <View style={styles.inputSection}>
          <TextInput
            mode="outlined"
            label="Your Name (Optional)"
            value={name}
            onChangeText={setName}
            style={styles.input}
            outlineColor="#e0e0e0"
            activeOutlineColor="#0f9b45"
            placeholder="Enter your name"
            returnKeyType="done"
            onSubmitEditing={handleContinue}
          />
        </View>

        
        <View style={styles.buttonSection}>
          <Button
            mode="contained"
            onPress={handleContinue}
            style={styles.continueBtn}
            contentStyle={styles.btnContent}
            buttonColor="#0f9b45"
            disabled={!name.trim()}
          >
            Continue
          </Button>

          <Button
            mode="text"
            onPress={handleSkip}
            style={styles.skipBtn}
            textColor="#6c6c6c"
          >
            Skip for now
          </Button>
        </View>

        {/* Footer */}
        <View style={styles.footer}>
          <Text style={styles.footerText}>
            Your data is stored locally on your device
          </Text>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f7fdf7",
  },
  content: {
    flex: 1,
    paddingHorizontal: 24,
    justifyContent: "center",
  },
  header: {
    alignItems: "center",
    marginBottom: 48,
  },
  logo: {
    width: 280,
    height: 90,
    marginBottom: 16,
  },
  tagline: {
    fontSize: 15,
    color: "#6a6a6a",
    textAlign: "center",
    paddingHorizontal: 20,
  },
  welcomeSection: {
    marginBottom: 32,
  },
  welcomeTitle: {
    fontSize: 28,
    fontWeight: "700",
    color: "#333",
    marginBottom: 8,
  },
  welcomeSubtitle: {
    fontSize: 16,
    color: "#6c6c6c",
  },
  inputSection: {
    marginBottom: 24,
  },
  input: {
    backgroundColor: "#fff",
    fontSize: 16,
  },
  buttonSection: {
    marginBottom: 24,
  },
  continueBtn: {
    borderRadius: 28,
    marginBottom: 12,
  },
  btnContent: {
    height: 56,
  },
  skipBtn: {
    marginTop: 8,
  },
  footer: {
    alignItems: "center",
    paddingTop: 20,
  },
  footerText: {
    fontSize: 12,
    color: "#999",
    textAlign: "center",
  },
});

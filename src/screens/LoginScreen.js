import React, { useState } from "react";
import { View, StyleSheet, KeyboardAvoidingView, Platform, Image, ScrollView, Alert } from "react-native";
import { Text, TextInput, Button, HelperText } from "react-native-paper";
import { auth } from "../services/firebaseConfig";
import { createUserWithEmailAndPassword, signInWithEmailAndPassword } from "firebase/auth";

export default function LoginScreen({ navigation }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [isSignUp, setIsSignUp] = useState(false);
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});

  function validateEmail(email) {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
  }

  function validateForm() {
    const newErrors = {};
    
    if (!email.trim()) {
      newErrors.email = "Email is required";
    } else if (!validateEmail(email)) {
      newErrors.email = "Please enter a valid email";
    }
    
    if (!password) {
      newErrors.password = "Password is required";
    } else if (password.length < 6) {
      newErrors.password = "Password must be at least 6 characters";
    }
    
    if (isSignUp && !name.trim()) {
      newErrors.name = "Name is required";
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }

  async function handleSignUp() {
    if (!validateForm()) return;
    
    setLoading(true);
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      console.log("User created:", userCredential.user.uid);
      
    } catch (error) {
      console.error("Sign up error:", error);
      let errorMessage = "Failed to create account";
      
      if (error.code === "auth/email-already-in-use") {
        errorMessage = "This email is already registered. Please sign in instead.";
      } else if (error.code === "auth/invalid-email") {
        errorMessage = "Invalid email address";
      } else if (error.code === "auth/weak-password") {
        errorMessage = "Password is too weak";
      }
      
      Alert.alert("Sign Up Error", errorMessage);
    } finally {
      setLoading(false);
    }
  }

  async function handleSignIn() {
    if (!validateForm()) return;
    
    setLoading(true);
    try {
      await signInWithEmailAndPassword(auth, email, password);
      
    } catch (error) {
      console.error("Sign in error:", error);
      let errorMessage = "Failed to sign in";
      
      if (error.code === "auth/user-not-found" || error.code === "auth/invalid-credential") {
        errorMessage = "Invalid email or password";
      } else if (error.code === "auth/wrong-password") {
        errorMessage = "Incorrect password";
      } else if (error.code === "auth/invalid-email") {
        errorMessage = "Invalid email address";
      }
      
      Alert.alert("Sign In Error", errorMessage);
    } finally {
      setLoading(false);
    }
  }

  return (
    <KeyboardAvoidingView 
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <ScrollView contentContainerStyle={styles.scrollContent}>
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
            <Text style={styles.welcomeTitle}>
              {isSignUp ? "Create Account" : "Welcome Back!"}
            </Text>
            <Text style={styles.welcomeSubtitle}>
              {isSignUp ? "Sign up to save your favorite restaurants" : "Sign in to access your favorites"}
            </Text>
          </View>

         
          <View style={styles.inputSection}>
            {isSignUp && (
              <>
                <TextInput
                  mode="outlined"
                  label="Name"
                  value={name}
                  onChangeText={(text) => {
                    setName(text);
                    if (errors.name) setErrors({...errors, name: null});
                  }}
                  style={styles.input}
                  outlineColor="#e0e0e0"
                  activeOutlineColor="#0f9b45"
                  placeholder="Enter your name"
                  error={!!errors.name}
                />
                {errors.name && <HelperText type="error">{errors.name}</HelperText>}
              </>
            )}

            <TextInput
              mode="outlined"
              label="Email"
              value={email}
              onChangeText={(text) => {
                setEmail(text);
                if (errors.email) setErrors({...errors, email: null});
              }}
              style={styles.input}
              outlineColor="#e0e0e0"
              activeOutlineColor="#0f9b45"
              placeholder="Enter your email"
              keyboardType="email-address"
              autoCapitalize="none"
              error={!!errors.email}
            />
            {errors.email && <HelperText type="error">{errors.email}</HelperText>}

            <TextInput
              mode="outlined"
              label="Password"
              value={password}
              onChangeText={(text) => {
                setPassword(text);
                if (errors.password) setErrors({...errors, password: null});
              }}
              style={styles.input}
              outlineColor="#e0e0e0"
              activeOutlineColor="#0f9b45"
              placeholder="Enter your password"
              secureTextEntry={!showPassword}
              error={!!errors.password}
              right={
                <TextInput.Icon
                  icon={showPassword ? "eye-off" : "eye"}
                  onPress={() => setShowPassword(!showPassword)}
                />
              }
            />
            {errors.password && <HelperText type="error">{errors.password}</HelperText>}
          </View>

          {/* Button Section */}
          <View style={styles.buttonSection}>
            <Button
              mode="contained"
              onPress={isSignUp ? handleSignUp : handleSignIn}
              style={styles.continueBtn}
              contentStyle={styles.btnContent}
              buttonColor="#0f9b45"
              loading={loading}
              disabled={loading}
            >
              {isSignUp ? "Sign Up" : "Sign In"}
            </Button>

            <Button
              mode="text"
              onPress={() => {
                setIsSignUp(!isSignUp);
                setErrors({});
              }}
              style={styles.switchBtn}
              textColor="#0f9b45"
            >
              {isSignUp ? "Already have an account? Sign In" : "Don't have an account? Sign Up"}
            </Button>
          </View>

          
          <Text style={styles.privacyNote}>
            By continuing, you agree to our Terms of Service and Privacy Policy
          </Text>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f7fdf7",
  },
  scrollContent: {
    flexGrow: 1,
  },
  content: {
    flex: 1,
    paddingHorizontal: 24,
    paddingVertical: 40,
    justifyContent: "center",
  },
  header: {
    alignItems: "center",
    marginBottom: 40,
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
    marginBottom: 4,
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
  switchBtn: {
    marginTop: 8,
  },
  privacyNote: {
    fontSize: 12,
    color: "#999",
    textAlign: "center",
    paddingHorizontal: 20,
  },
});

import React, { useState, useEffect } from "react";
import { Provider as PaperProvider } from "react-native-paper";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import AsyncStorage from "@react-native-async-storage/async-storage";
import LoginScreen from "./src/screens/LoginScreen";
import MainTabs from "./src/navigation/MainTabs";

const Stack = createNativeStackNavigator();

export default function App() {
  const [hasSeenWelcome, setHasSeenWelcome] = useState(null);
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    checkWelcomeStatus();
  }, [refreshKey]);

  async function checkWelcomeStatus() {
    try {
     ;
      const seen = await AsyncStorage.getItem("hasSeenWelcome");
      setHasSeenWelcome(seen === "true");
    } catch (e) {
      setHasSeenWelcome(false);
    }
  }

 
  global.refreshApp = () => {
    setHasSeenWelcome(null);
    setRefreshKey(prev => prev + 1);
  };

  if (hasSeenWelcome === null) {
    return null; 
  }

  return (
    <PaperProvider>
      <NavigationContainer>
        <Stack.Navigator screenOptions={{ headerShown: false }}>
          {!hasSeenWelcome ? (
            <Stack.Screen name="Login" component={LoginScreen} />
          ) : null}
          <Stack.Screen name="MainTabs" component={MainTabs} />
        </Stack.Navigator>
      </NavigationContainer>
    </PaperProvider>
  );
}


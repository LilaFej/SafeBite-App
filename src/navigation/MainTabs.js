import React from "react";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import HomeScreen from "../screens/HomeScreen";
import MapScreen from "../screens/MapScreen";
import ProfileScreen from "../screens/ProfileScreen";
import RestaurantDetailsScreen from "../screens/RestaurantDetailsScreen";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { IconButton } from "react-native-paper";

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

function HomeStack() {
  return (
    <Stack.Navigator>
      <Stack.Screen 
      name="Home" 
      component={HomeScreen} 
      options={{ headerShown: false }} />
      <Stack.Screen 
      name="Details" 
      component={RestaurantDetailsScreen} 
      options={{ title: "Restaurant Details" }} />
    </Stack.Navigator>
  );
}

function MapStack() {
  return (
    <Stack.Navigator>
      <Stack.Screen 
      name="Map" 
      component={MapScreen} 
      options={{ headerShown: false }} />
      <Stack.Screen 
      name="Details" 
      component={RestaurantDetailsScreen} 
      options={{ title: "Restaurant Details" }} />
    </Stack.Navigator>
  );
}

function ProfileStack() {
  return (
    <Stack.Navigator>
      <Stack.Screen 
      name="Profile" 
      component={ProfileScreen} 
      options={{ headerShown: false }} />
      <Stack.Screen 
      name="Details" 
      component={RestaurantDetailsScreen} options={{ title: "Restaurant Details" }} />
    </Stack.Navigator>
  );
}

export default function MainTabs() {
  return (
    <Tab.Navigator screenOptions={{ headerShown: false }}>
      <Tab.Screen 
      name="HomeTab" 
      component={HomeStack} 
      options={{ tabBarLabel: "Home", 
      tabBarIcon: ({ color, size }) => <IconButton icon="home" size={size} /> }} />
      <Tab.Screen 
      name="MapTab" 
      component={MapStack} 
      options={{ tabBarLabel: "Map", tabBarIcon: ({ color, size }) => <IconButton icon="map" size={size} /> }} />
      <Tab.Screen 
      name="ProfileTab" 
      component={ProfileStack} 
      options={{ tabBarLabel: "Profile", tabBarIcon: ({ color, size }) => <IconButton icon="account" size={size} /> }} />
    </Tab.Navigator>
  );
}

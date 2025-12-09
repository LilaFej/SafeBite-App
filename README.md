# SafeBite App

SafeBite is a React Native mobile application that helps users find restaurants matching their dietary needs.  
Users can filter by preferences such as **Vegan, Vegetarian, Gluten-Free, and Nut-Free**, view results in a list or on a map, save favorites to the cloud, and write reviews for restaurants they've visited.

---

## 🚀 Features
- **Dietary Filtering** – Filter restaurants by Vegan, Vegetarian, Gluten-Free, and Nut-Free options
- **Restaurant Search** – Find nearby restaurants using Google Places API with keyword-based filtering
- **Interactive Map View** – View restaurants on a map with custom markers and draggable bottom sheet
  - 3D map view toggle (60° pitch for building views)
  - Satellite/hybrid map type toggle
  - Real-time opening hours
  - Apple Maps navigation integration
- **Restaurant Details** – View full information including:
  - Photos from Google Places API
  - Real-time opening hours with color-coded status
  - Phone number and address
  - Get directions via Apple Maps (iOS) or Google Maps (Android)
- **User Reviews** – Rate and review restaurants (1-5 stars with text)
  - Write, edit, and delete your own reviews
  - View reviews from other users
  - Average rating calculation
- **Favorites System** – Save favorite restaurants to your account (synced across devices via Firestore)
- **User Authentication** – Firebase Email/Password authentication
  - Sign up with email and password
  - Secure login system
  - User-specific data storage
- **Modern UI** – Clean, green-themed design with custom logo
  - Redesigned restaurant cards with floating heart button
  - Swipeable bottom sheet on map view
  - Profile screen with user personalization

---

## 🛠 Technologies Used
- **React Native (Expo ~54.0.25)** – cross-platform mobile development
- **React Navigation** – bottom tabs + native stack navigation
- **React Native Paper (^5.14.5)** – Material Design UI components
- **MaterialCommunityIcons (^10.3.0)** – icon set
- **Expo Location (~19.0.7)** – device GPS access
- **react-native-maps (1.20.1)** – Google Maps integration with PROVIDER_GOOGLE
- **Firebase (12.6.0)** – Backend services
  - Firebase Authentication – user sign up/sign in
  - Cloud Firestore – user-specific favorites and restaurant reviews
- **Google Places API** – restaurant search, details, photos, and real-time hours

---




import AsyncStorage from "@react-native-async-storage/async-storage";

const FAVORITES_KEY = "safebite_favorites_v1";

export async function getFavorites() {
  try {
    const raw = await AsyncStorage.getItem(FAVORITES_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    console.error("Failed to load favorites", e);
    return [];
  }
}

export async function saveFavorite(restaurant) {
  try {
    const list = await getFavorites();
   
    const exists = list.find((r) => r.place_id === restaurant.place_id);
    if (!exists) {
      list.push(restaurant);
      await AsyncStorage.setItem(FAVORITES_KEY, JSON.stringify(list));
    }
  } catch (e) {
    console.error("Failed to save favorite", e);
  }
}

export async function removeFavorite(place_id) {
  try {
    const list = await getFavorites();
    const newList = list.filter((r) => r.place_id !== place_id);
    await AsyncStorage.setItem(FAVORITES_KEY, JSON.stringify(newList));
  } catch (e) {
    console.error("Failed to remove favorite", e);
  }
}

export async function isFavorite(place_id) {
  try {
    const list = await getFavorites();
    return !!list.find((r) => r.place_id === place_id);
  } catch (e) {
    return false;
  }
}

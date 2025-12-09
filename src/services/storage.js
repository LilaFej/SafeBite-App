import { auth, db } from "./firebaseConfig";
import { collection, doc, setDoc, deleteDoc, getDocs, query, where } from "firebase/firestore";


export async function getFavorites() {
  try {
    const user = auth.currentUser;
    if (!user) return [];

    const favoritesRef = collection(db, "users", user.uid, "favorites");
    const snapshot = await getDocs(favoritesRef);
    
    return snapshot.docs.map(doc => ({
      place_id: doc.id,
      ...doc.data()
    }));
  } catch (e) {
    console.error("Failed to load favorites", e);
    return [];
  }
}


export async function saveFavorite(restaurant) {
  try {
    const user = auth.currentUser;
    if (!user) {
      console.error("No user logged in");
      return;
    }

    const favoriteRef = doc(db, "users", user.uid, "favorites", restaurant.place_id);
    await setDoc(favoriteRef, {
      name: restaurant.name,
      rating: restaurant.rating,
      address: restaurant.address || restaurant.vicinity,
      dietary: restaurant.dietary || [],
      photoUrl: restaurant.photoUrl || null,
      savedAt: new Date().toISOString()
    });
  } catch (e) {
    console.error("Failed to save favorite", e);
  }
}


export async function removeFavorite(place_id) {
  try {
    const user = auth.currentUser;
    if (!user) return;

    const favoriteRef = doc(db, "users", user.uid, "favorites", place_id);
    await deleteDoc(favoriteRef);
  } catch (e) {
    console.error("Failed to remove favorite", e);
  }
}


export async function isFavorite(place_id) {
  try {
    const favorites = await getFavorites();
    return !!favorites.find((r) => r.place_id === place_id);
  } catch (e) {
    return false;
  }
}


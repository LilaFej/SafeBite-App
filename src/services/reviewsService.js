import { db, auth } from "./firebaseConfig";
import { collection, doc, setDoc, deleteDoc, getDocs, query, orderBy, where, getDoc } from "firebase/firestore";


export async function getRestaurantReviews(place_id) {
  try {
    const reviewsRef = collection(db, "restaurants", place_id, "reviews");
    const q = query(reviewsRef, orderBy("createdAt", "desc"));
    const snapshot = await getDocs(q);
    
    return snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));
  } catch (e) {
    console.error("Failed to load reviews", e);
    return [];
  }
}


export async function saveReview(place_id, rating, reviewText) {
  try {
    const user = auth.currentUser;
    if (!user) {
      throw new Error("Must be logged in to review");
    }

    const reviewRef = doc(db, "restaurants", place_id, "reviews", user.uid);
    await setDoc(reviewRef, {
      userId: user.uid,
      userEmail: user.email,
      userName: user.displayName || user.email.split('@')[0],
      rating: rating,
      reviewText: reviewText.trim(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    });
  } catch (e) {
    console.error("Failed to save review", e);
    throw e;
  }
}


export async function deleteReview(place_id) {
  try {
    const user = auth.currentUser;
    if (!user) return;

    const reviewRef = doc(db, "restaurants", place_id, "reviews", user.uid);
    await deleteDoc(reviewRef);
  } catch (e) {
    console.error("Failed to delete review", e);
    throw e;
  }
}


export async function getUserReview(place_id) {
  try {
    const user = auth.currentUser;
    if (!user) return null;

    const reviewRef = doc(db, "restaurants", place_id, "reviews", user.uid);
    const reviewDoc = await getDoc(reviewRef);
    
    if (reviewDoc.exists()) {
      return {
        id: reviewDoc.id,
        ...reviewDoc.data()
      };
    }
    return null;
  } catch (e) {
    console.error("Failed to get user review", e);
    return null;
  }
}


export async function getAverageRating(place_id) {
  try {
    const reviews = await getRestaurantReviews(place_id);
    if (reviews.length === 0) return null;
    
    const sum = reviews.reduce((acc, review) => acc + review.rating, 0);
    return {
      average: (sum / reviews.length).toFixed(1),
      count: reviews.length
    };
  } catch (e) {
    console.error("Failed to calculate average rating", e);
    return null;
  }
}

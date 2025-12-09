import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyCXfmRV8BCnufOiDViNeaKXPlPNWpaiQ8A",
  authDomain: "safebite-app-10658.firebaseapp.com",
  projectId: "safebite-app-10658",
  storageBucket: "safebite-app-10658.firebasestorage.app",
  messagingSenderId: "20765194730",
  appId: "1:20765194730:web:fdef35c08b2b75e1779a93"
};


const app = initializeApp(firebaseConfig);


export const auth = getAuth(app);


export const db = getFirestore(app);

export default app;

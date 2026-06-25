import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

// Configured from firebase-applet-config.json
const firebaseConfig = {
  apiKey: "AIzaSyDWOOuEGpFMJ844LOh9FLRDxC-5XpgnFII",
  authDomain: "practical-journey-j6vd8.firebaseapp.com",
  projectId: "practical-journey-j6vd8",
  storageBucket: "practical-journey-j6vd8.firebasestorage.app",
  messagingSenderId: "323856153616",
  appId: "1:323856153616:web:738d68cb0345d57f019e95"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);

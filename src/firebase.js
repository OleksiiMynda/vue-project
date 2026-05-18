import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyBEoU-KUwFL1fjD6v0sVTYiFgxqdKm_En8",
  authDomain: "mape-8492c.firebaseapp.com",
  databaseURL: "https://mape-8492c-default-rtdb.firebaseio.com",
  projectId: "mape-8492c",
  storageBucket: "mape-8492c.firebasestorage.app",
  messagingSenderId: "985817738937",
  appId: "1:985817738937:web:778e0deef73f303d633568",
  measurementId: "G-JN75MCYWJZ"
};

const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);
export const auth = getAuth(app);
export const db = getFirestore(app);
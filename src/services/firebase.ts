import { initializeApp } from "firebase/app";
import { getDatabase } from "firebase/database";

const firebaseConfig = {
  apiKey: "AIzaSyA78E-q4kXZLTkqkMgE1bB7X5xitLTlF00",
  authDomain: "iot-projects-8a59c.firebaseapp.com",
  projectId: "iot-projects-8a59c",
  storageBucket: "iot-projects-8a59c.firebasestorage.app",
  messagingSenderId: "358863398683",
  appId: "1:358863398683:web:418e8be07875c9b89655be",
  measurementId: "G-LCLY7163NT",
  databaseURL: "https://iot-projects-8a59c-default-rtdb.firebaseio.com"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Realtime Database
const rtdb = getDatabase(app);

export { app, rtdb };

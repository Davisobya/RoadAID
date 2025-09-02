import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';
// Firebase Messaging is not compatible with React Native
// Use Expo Notifications instead for push notifications

// Your Firebase configuration
// Replace with your actual Firebase project configuration
const firebaseConfig = {
  apiKey: "your-api-key",
  authDomain: "your-project.firebaseapp.com",
  projectId: "your-project-id",
  storageBucket: "your-project.appspot.com",
  messagingSenderId: "your-sender-id",
  appId: "your-app-id"
};

// Temporarily comment out Firebase initialization for testing
// const app = initializeApp(firebaseConfig);

// Initialize Firebase services
// export const auth = getAuth(app);
// export const db = getFirestore(app);
// export const storage = getStorage(app);
// export const messaging = getMessaging(app); // Commented out - use Expo Notifications instead

// Temporary mock exports for testing
export const auth = null;
export const db = null;
export const storage = null;

// export default app;
export default null; 
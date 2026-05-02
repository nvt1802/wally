import { initializeApp, getApps, getApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
// @ts-ignore - Firebase types might not expose getReactNativePersistence depending on the version, but the runtime requires it
import { initializeAuth, getReactNativePersistence, getAuth, Auth } from 'firebase/auth';
import AsyncStorage from '@react-native-async-storage/async-storage';

const firebaseConfig = {
  apiKey: process.env.EXPO_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.EXPO_PUBLIC_FIREBASE_APP_ID,
  measurementId: process.env.EXPO_PUBLIC_FIREBASE_MEASUREMENT_ID
};

// Khởi tạo Firebase
const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();

// Khởi tạo các dịch vụ
export const db = getFirestore(app);

// Initialize Auth with AsyncStorage persistence
const auth = (() => {
  if (getApps().length > 0) {
    try {
      return getAuth(app);
    } catch (e) {
      // If getAuth fails, it might not be initialized with persistence yet
    }
  }
  return initializeAuth(app, {
    persistence: getReactNativePersistence(AsyncStorage),
  });
})();

export { auth };

export default app;

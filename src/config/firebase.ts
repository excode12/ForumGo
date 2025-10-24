// Firebase Configuration - ForumGo_Pro
import { initializeApp } from "firebase/app";
import { getFirestore, connectFirestoreEmulator } from "firebase/firestore";
import { getAuth, connectAuthEmulator } from "firebase/auth";
import { getStorage, connectStorageEmulator } from "firebase/storage";
import { getAnalytics, isSupported } from "firebase/analytics";

// Your Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyB8zJ6DnX9jGkqCF16fxIhmIsp2TiuHnVk",
  authDomain: "forumgo-4f37d.firebaseapp.com",
  projectId: "forumgo-4f37d",
  storageBucket: "forumgo-4f37d.firebasestorage.app",
  messagingSenderId: "40630333155",
  appId: "1:40630333155:web:6bc2c701b5e912353adfd6",
  measurementId: "G-M2QBQ6HSG7"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firebase services
export const db = getFirestore(app);
export const auth = getAuth(app);
export const storage = getStorage(app);

// Initialize Analytics only if supported (prevents warnings in React Native)
let analytics: any = null;
isSupported().then((supported) => {
  if (supported) {
    analytics = getAnalytics(app);
    console.log('📊 Analytics initialized');
  } else {
    console.log('📊 Analytics not supported in this environment');
  }
});

export { analytics };

// Connect to emulators in development (commented out for now)
// if (__DEV__) {
//   console.log('🔧 Development mode: Attempting to connect to Firebase emulators...');
//   
//   // Check if emulators are already connected
//   const isEmulatorConnected = (auth as any)._delegate?._config?.emulator;
//   
//   if (!isEmulatorConnected) {
//     try {
//       console.log('🔥 Connecting to Firebase emulators...');
//       
//       // Connect to Auth emulator first
//       connectAuthEmulator(auth, 'http://localhost:9099', { disableWarnings: true });
//       console.log('✅ Connected to Auth emulator on localhost:9099');
//       
//       // Connect to Firestore emulator
//       connectFirestoreEmulator(db, 'localhost', 8080);
//       console.log('✅ Connected to Firestore emulator on localhost:8080');
//       
//       // Connect to Storage emulator
//       connectStorageEmulator(storage, 'localhost', 9199);
//       console.log('✅ Connected to Storage emulator on localhost:9199');
//       
//       console.log('🎉 All Firebase emulators connected successfully!');
//     } catch (error) {
//       console.error('❌ Emulator connection failed:', error);
//       console.log('⚠️ Falling back to production Firebase servers');
//     }
//   } else {
//     console.log('ℹ️ Already connected to Firebase emulators');
//   }
// } else {
//   console.log('🏭 Production mode: Using Firebase production servers');
// }

// For now, use production Firebase servers
console.log('🏭 Using Firebase production servers');

// Firebase is ready for production use
console.log('🔥 Firebase initialized successfully');
console.log('📱 Project ID:', firebaseConfig.projectId);
console.log('🌐 Auth Domain:', firebaseConfig.authDomain);
console.log('🔑 API Key:', firebaseConfig.apiKey.substring(0, 10) + '...');
console.log('📦 Storage Bucket:', firebaseConfig.storageBucket);

export default app;
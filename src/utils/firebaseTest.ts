// Firebase Connection Test
import { auth, db } from '../config/firebase';
import { doc, getDoc } from 'firebase/firestore';

export const testFirebaseConnection = async (): Promise<boolean> => {
  try {
    console.log('🧪 Testing Firebase connection...');
    
    // Test 1: Check if auth is initialized
    console.log('✅ Firebase Auth initialized:', !!auth);
    
    // Test 2: Check if Firestore is initialized
    console.log('✅ Firebase Firestore initialized:', !!db);
    
    // Test 3: Try to read from Firestore (this will test network connectivity)
    console.log('🌐 Testing Firestore network connection...');
    const testDoc = doc(db, 'test', 'connection');
    await getDoc(testDoc);
    console.log('✅ Firestore network connection successful');
    
    return true;
  } catch (error) {
    console.error('❌ Firebase connection test failed:', error);
    return false;
  }
};

export const testFirebaseAuth = async (): Promise<boolean> => {
  try {
    console.log('🧪 Testing Firebase Auth...');
    
    // Test auth state
    const currentUser = auth.currentUser;
    console.log('👤 Current user:', currentUser ? currentUser.uid : 'None');
    
    // Test auth domain
    console.log('🌐 Auth domain:', auth.app.options.authDomain);
    
    return true;
  } catch (error) {
    console.error('❌ Firebase Auth test failed:', error);
    return false;
  }
};


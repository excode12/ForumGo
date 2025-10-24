// Firebase Authentication Service
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signOut, 
  onAuthStateChanged,
  User,
  UserCredential
} from 'firebase/auth';
import { auth } from '../config/firebase';

export interface AuthUser {
  id: string;
  email: string;
  username?: string;
  role: string;
  organization?: string;
  createdAt: string;
}

export class FirebaseAuthService {
  // Convert Firebase User to AuthUser
  private convertFirebaseUser(firebaseUser: User, additionalData?: any): AuthUser {
    return {
      id: firebaseUser.uid,
      email: firebaseUser.email || '',
      username: additionalData?.username || firebaseUser.email?.split('@')[0] || '',
      role: additionalData?.role || 'field_worker',
      organization: additionalData?.organization,
      createdAt: new Date().toISOString(),
    };
  }

  // Login with email and password
  async login(email: string, password: string): Promise<AuthUser> {
    try {
      console.log('🔥 Firebase Auth: Starting login...');
      console.log('📧 Email:', email);
      
      const userCredential: UserCredential = await signInWithEmailAndPassword(auth, email, password);
      const user = this.convertFirebaseUser(userCredential.user);
      console.log('✅ Firebase Auth: Login successful', user);
      return user;
    } catch (error: any) {
      console.error('❌ Firebase Auth: Login failed', error);
      
      // Provide more specific error messages
      if (error.code === 'auth/network-request-failed') {
        throw new Error('Login failed: Network error. Please check your internet connection and try again.');
      } else if (error.code === 'auth/user-not-found') {
        throw new Error('Login failed: No account found with this email. Please register first or check your email.');
      } else if (error.code === 'auth/wrong-password') {
        throw new Error('Login failed: Incorrect password. Please try again.');
      } else if (error.code === 'auth/invalid-email') {
        throw new Error('Login failed: Invalid email address. Please enter a valid email.');
      } else if (error.code === 'auth/invalid-credential') {
        throw new Error('Login failed: Invalid credentials. Please check your email and password, or register first.');
      } else {
        throw new Error(`Login failed: ${error.message || 'Unknown error'}`);
      }
    }
  }

  // Register new user
  async register(email: string, password: string, additionalData?: any): Promise<AuthUser> {
    try {
      console.log('🔥 Firebase Auth: Starting registration...');
      console.log('📧 Email:', email);
      console.log('🔑 Password length:', password.length);
      
      // Using production Firebase servers
      console.log('🔧 Using Firebase production servers');
      
      // Add timeout to prevent hanging
      const timeoutDuration = 15000;
      const timeoutPromise = new Promise((_, reject) => {
        setTimeout(() => reject(new Error('Registration timeout - please check your internet connection')), timeoutDuration);
      });
      
      const registrationPromise = createUserWithEmailAndPassword(auth, email, password);
      const userCredential: UserCredential = await Promise.race([registrationPromise, timeoutPromise]) as UserCredential;
      
      const user = this.convertFirebaseUser(userCredential.user, additionalData);
      console.log('✅ Firebase Auth: Registration successful', user);
      return user;
    } catch (error: any) {
      console.error('❌ Firebase Auth: Registration failed', error);
      
      // Provide more specific error messages
      if (error.code === 'auth/network-request-failed' || error.message.includes('timeout')) {
        throw new Error('Registration failed: Network error. Please check your internet connection and try again.');
      } else if (error.code === 'auth/email-already-in-use') {
        throw new Error('Registration failed: This email is already registered. Please try logging in instead.');
      } else if (error.code === 'auth/weak-password') {
        throw new Error('Registration failed: Password is too weak. Please choose a stronger password.');
      } else if (error.code === 'auth/invalid-email') {
        throw new Error('Registration failed: Invalid email address. Please enter a valid email.');
      } else {
        throw new Error(`Registration failed: ${error.message || 'Unknown error'}`);
      }
    }
  }

  // Logout user
  async logout(): Promise<void> {
    try {
      console.log('🔥 Firebase Auth: Starting logout...');
      await signOut(auth);
      console.log('✅ Firebase Auth: Logout successful');
    } catch (error) {
      console.error('❌ Firebase Auth: Logout failed', error);
      throw new Error(`Logout failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  // Get current user
  getCurrentUser(): User | null {
    return auth.currentUser;
  }

  // Listen to auth state changes
  onAuthStateChanged(callback: (user: User | null) => void) {
    return onAuthStateChanged(auth, callback);
  }
}

export default new FirebaseAuthService();

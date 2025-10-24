// Authentication Context - Firebase Integration
import React, { createContext, useState, useEffect, useContext, ReactNode } from 'react';
import { AuthContextType, User, LoginCredentials, RegisterData } from '../types';
import { generateId } from '../utils/helpers';
import FirebaseAuthService, { AuthUser } from '../services/firebaseAuth';
import { sendPasswordResetEmail } from 'firebase/auth';
import { auth } from '../config/firebase';
import { testBasicConnectivity, testFirebaseDomain } from '../utils/networkTest';
import { testNetworkConnectivity, getNetworkRecommendations } from '../utils/networkDiagnostics';

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [hasSeenOnboarding, setHasSeenOnboarding] = useState(false);

  useEffect(() => {
    checkAuthStatus();
    
    // Listen to Firebase auth state changes
    const unsubscribe = FirebaseAuthService.onAuthStateChanged((firebaseUser) => {
      if (firebaseUser) {
        const authUser: User = {
          id: firebaseUser.uid,
          email: firebaseUser.email || '',
          username: firebaseUser.email?.split('@')[0] || '',
          role: 'field_worker',
          createdAt: new Date().toISOString(),
        };
        setUser(authUser);
        console.log('🔥 Firebase Auth: User signed in', authUser);
      } else {
        setUser(null);
        console.log('🔥 Firebase Auth: User signed out');
      }
      setIsLoading(false);
    });

    return () => {
      if (unsubscribe) {
        unsubscribe();
      }
    };
  }, []);

  const checkAuthStatus = async () => {
    try {
      console.log('🔍 Checking Firebase authentication status...');
      
      console.log('🔥 Firebase Auth: Checking current user...');
      
      const currentUser = FirebaseAuthService.getCurrentUser();
      if (currentUser) {
        const authUser: User = {
          id: currentUser.uid,
          email: currentUser.email || '',
          username: currentUser.email?.split('@')[0] || '',
          role: 'field_worker',
          createdAt: new Date().toISOString(),
        };
        setUser(authUser);
        console.log('✅ Firebase Auth: User already signed in', authUser);
      } else {
        console.log('ℹ️ Firebase Auth: No user signed in');
      }
    } catch (error) {
      console.error('❌ Firebase Auth: Error checking auth status', error);
    } finally {
      setIsLoading(false);
    }
  };

  const login = async (credentials: LoginCredentials): Promise<void> => {
    try {
      setIsLoading(true);
      console.log('🔥 Firebase Auth: Starting login...');
      console.log('📧 Email:', credentials.email);

      const authUser = await FirebaseAuthService.login(credentials.email, credentials.password);
      const user: User = {
        id: authUser.id,
        email: authUser.email,
        username: authUser.username,
        role: authUser.role,
        organization: authUser.organization,
        createdAt: authUser.createdAt,
      };
      
      setUser(user);
      console.log('✅ Firebase Auth: Login successful', user);

    } catch (error) {
      console.error('❌ Firebase Auth: Login failed', error);
      throw new Error(`Login failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      setIsLoading(false);
    }
  };

  const register = async (data: RegisterData): Promise<void> => {
    try {
      setIsLoading(true);
      console.log('🔥 Firebase Auth: Starting registration...');
      console.log('📧 Email:', data.email);
      console.log('👤 Username:', data.username);

      const authUser = await FirebaseAuthService.register(data.email, data.password, {
        username: data.username,
        role: 'field_worker',
        organization: data.organization,
      });
      
      const user: User = {
        id: authUser.id,
        email: authUser.email,
        username: authUser.username,
        role: authUser.role,
        organization: authUser.organization,
        createdAt: authUser.createdAt,
      };
      
      setUser(user);
      console.log('✅ Firebase Auth: Registration successful', user);

    } catch (error) {
      console.error('❌ Firebase Auth: Registration failed', error);
      throw new Error(`Registration failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      setIsLoading(false);
    }
  };

  const logout = async (): Promise<void> => {
    try {
      setIsLoading(true);
      console.log('🔥 Firebase Auth: Starting logout...');
      
      await FirebaseAuthService.logout();
      setUser(null);
      console.log('✅ Firebase Auth: Logout successful');

    } catch (error) {
      console.error('❌ Firebase Auth: Logout failed', error);
      throw new Error(`Logout failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      setIsLoading(false);
    }
  };

  const forgotPassword = async (email: string): Promise<void> => {
    try {
      setIsLoading(true);
      console.log('🔥 Firebase Auth: Sending password reset email...');
      console.log('📧 Email:', email);

      await sendPasswordResetEmail(auth, email);
      console.log('✅ Password reset email sent successfully');

    } catch (error) {
      console.error('❌ Firebase Auth: Password reset failed', error);
      throw new Error(`Password reset failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      setIsLoading(false);
    }
  };


  const markOnboardingSeen = async (): Promise<void> => {
    try {
      setHasSeenOnboarding(true);
      console.log('✅ Onboarding marked as seen');
    } catch (error) {
      console.error('❌ Error marking onboarding as seen:', error);
    }
  };

  const value = {
    user,
    isAuthenticated: !!user,
    isLoading,
    hasSeenOnboarding,
    login,
    register,
    logout,
    forgotPassword,
    markOnboardingSeen,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
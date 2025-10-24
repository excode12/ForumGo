// Main App Navigator
import React from 'react';
import { Text } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { FontAwesomeIcon } from '@fortawesome/react-native-fontawesome';
import { faHome, faList, faSync, faUser } from '@fortawesome/free-solid-svg-icons';
import { RootStackParamList, BottomTabParamList } from '../types';
import { useAuth } from '../contexts/AuthContext';

// Import screens (will be created next)
import SplashScreen from '../screens/Auth/SplashScreen';
import OnboardingScreen from '../screens/Onboarding/OnboardingScreen';
import LoginScreen from '../screens/Auth/LoginScreen';
import RegisterScreen from '../screens/Auth/RegisterScreen';
import HomeScreen from '../screens/Dashboard/HomeScreen';
import SurveyListScreen from '../screens/Survey/SurveyListScreen';
import CreateSurveyScreen from '../screens/Survey/CreateSurveyScreen';
import AICreateSurveyScreen from '../screens/Survey/AICreateSurveyScreen';
import TemplateSelectionScreen from '../screens/Survey/TemplateSelectionScreen';
import EditSurveyScreen from '../screens/Survey/EditSurveyScreen';
import PreviewSurveyScreen from '../screens/Survey/PreviewSurveyScreen';
import TakeSurveyScreen from '../screens/Survey/TakeSurveyScreen';
import SurveyResponsesScreen from '../screens/Survey/SurveyResponsesScreen';
import SyncCenterScreen from '../screens/Dashboard/SyncCenterScreen';
import AnalyticsScreen from '../screens/Dashboard/AnalyticsScreen';
import SettingsScreen from '../screens/Settings/SettingsScreen';

const Stack = createStackNavigator<RootStackParamList>();
const Tab = createBottomTabNavigator<BottomTabParamList>();

// Bottom Tab Navigator
const MainTabs: React.FC = () => {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: '#FF9D00',
        tabBarInactiveTintColor: '#FFFFFF',
        tabBarStyle: {
          backgroundColor: '#000000',
          borderTopWidth: 1,
          borderTopColor: '#333333',
          height: 80,
          paddingBottom: 10,
          paddingTop: 10,
        },
      }}
    >
      <Tab.Screen 
        name="Home" 
        component={HomeScreen}
        options={{
          tabBarLabel: 'Home',
          tabBarIcon: ({ color }) => <TabIcon name="home" color={color} />,
        }}
      />
      <Tab.Screen 
        name="Surveys" 
        component={SurveyListScreen}
        options={{
          tabBarLabel: 'Surveys',
          tabBarIcon: ({ color }) => <TabIcon name="list" color={color} />,
        }}
      />
      <Tab.Screen 
        name="Sync" 
        component={SyncCenterScreen}
        options={{
          tabBarLabel: 'Sync',
          tabBarIcon: ({ color }) => <TabIcon name="sync" color={color} />,
        }}
      />
      <Tab.Screen 
        name="Profile" 
        component={SettingsScreen}
        options={{
          tabBarLabel: 'Profile',
          tabBarIcon: ({ color }) => <TabIcon name="person" color={color} />,
        }}
      />
    </Tab.Navigator>
  );
};

// Simple Tab Icon Component
const TabIcon: React.FC<{ name: string; color: string }> = ({ name, color }) => {
  const icons: { [key: string]: any } = {
    home: faHome,
    list: faList,
    sync: faSync,
    person: faUser,
  };
  
  return (
    <FontAwesomeIcon icon={icons[name] || faHome} size={18} color={color} />
  );
};

// Main App Navigator
export const AppNavigator: React.FC = () => {
  const { isAuthenticated, isLoading, hasSeenOnboarding } = useAuth();

  console.log('🧭 AppNavigator: Navigation state', {
    isAuthenticated,
    isLoading,
    hasSeenOnboarding
  });

  if (isLoading) {
    return <SplashScreen />;
  }

  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {!isAuthenticated ? (
          // Auth Stack
          <>
            {!hasSeenOnboarding && <Stack.Screen name="Onboarding" component={OnboardingScreen} />}
            <Stack.Screen name="Login" component={LoginScreen} />
            <Stack.Screen name="Register" component={RegisterScreen} />
          </>
        ) : (
          // Main App Stack
          <>
            <Stack.Screen name="Main" component={MainTabs} />
            <Stack.Screen 
              name="CreateSurvey" 
              component={CreateSurveyScreen}
              options={{ headerShown: false }}
            />
            <Stack.Screen 
              name="AICreateSurvey" 
              component={AICreateSurveyScreen}
              options={{ headerShown: false }}
            />
            <Stack.Screen 
              name="TemplateSelection" 
              component={TemplateSelectionScreen}
              options={{ headerShown: false }}
            />
            <Stack.Screen 
              name="EditSurvey" 
              component={EditSurveyScreen}
              options={{ headerShown: false }}
            />
            <Stack.Screen 
              name="PreviewSurvey" 
              component={PreviewSurveyScreen}
              options={{ headerShown: true, title: 'Preview Survey' }}
            />
            <Stack.Screen 
              name="TakeSurvey" 
              component={TakeSurveyScreen}
              options={{ headerShown: true, title: 'Take Survey' }}
            />
            <Stack.Screen 
              name="SurveyResponses" 
              component={SurveyResponsesScreen}
              options={{ headerShown: false }}
            />
            <Stack.Screen 
              name="SurveyList" 
              component={SurveyListScreen}
              options={{ headerShown: true, title: 'Surveys' }}
            />
            <Stack.Screen 
              name="SyncCenter" 
              component={SyncCenterScreen}
              options={{ headerShown: true, title: 'Sync Center' }}
            />
            <Stack.Screen 
              name="Analytics" 
              component={AnalyticsScreen}
              options={{ headerShown: true, title: 'Analytics' }}
            />
            <Stack.Screen 
              name="Settings" 
              component={SettingsScreen}
              options={{ headerShown: true, title: 'Settings' }}
            />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
};


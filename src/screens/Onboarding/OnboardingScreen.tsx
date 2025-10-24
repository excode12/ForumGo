// Onboarding Screen
import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Dimensions,
  TouchableOpacity,
  Image,
  StatusBar,
  Animated,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useAuth } from '../../contexts/AuthContext';
import { FontAwesomeIcon } from '@fortawesome/react-native-fontawesome';
import { faArrowRight, faArrowLeft, faCheck } from '@fortawesome/free-solid-svg-icons';

const { width, height } = Dimensions.get('window');

const OnboardingScreen: React.FC = () => {
  const navigation = useNavigation();
  const { markOnboardingSeen } = useAuth();
  const [currentScreen, setCurrentScreen] = useState(0);
  
  // Animation values
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.8)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;
  const rotateAnim = useRef(new Animated.Value(0)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;

  const onboardingData = [
    {
      id: 1,
      title: 'Welcome',
      subtitle: 'Create Powerful Surveys',
      description: 'Design, distribute, and analyze surveys with our intuitive platform. Get insights that matter.',
      backgroundColor: '#000000',
      accentColor: '#FF9D00',
    },
    {
      id: 2,
      title: 'Real-Time Analytics',
      subtitle: 'Track Your Success',
      description: 'Monitor survey performance with live analytics, response tracking, and detailed insights.',
      backgroundColor: '#FF9D00',
      accentColor: '#000000',
    },
    {
      id: 3,
      title: 'Ready to Start?',
      subtitle: 'Let\'s Create Something Amazing',
      description: 'Join thousands of users who trust ForumGo Pro for their survey needs. Your journey starts here.',
      backgroundColor: '#000000',
      accentColor: '#FF9D00',
    },
  ];

  const nextScreen = async () => {
    if (currentScreen < onboardingData.length - 1) {
      setCurrentScreen(currentScreen + 1);
    } else {
      // Mark onboarding as seen - navigation will be handled by AppNavigator
      console.log('🎯 Get Started clicked - marking onboarding as seen');
      await markOnboardingSeen();
      console.log('✅ Onboarding marked as seen - should navigate to login');
    }
  };

  const prevScreen = () => {
    if (currentScreen > 0) {
      setCurrentScreen(currentScreen - 1);
    }
  };

  const skipOnboarding = async () => {
    // Mark onboarding as seen - navigation will be handled by AppNavigator
    await markOnboardingSeen();
  };

  const currentData = onboardingData[currentScreen];

  // Animation effects
  useEffect(() => {
    // Fade in animation
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 800,
      useNativeDriver: true,
    }).start();

    // Scale animation
    Animated.spring(scaleAnim, {
      toValue: 1,
      tension: 50,
      friction: 7,
      useNativeDriver: true,
    }).start();

    // Slide animation
    Animated.timing(slideAnim, {
      toValue: 0,
      duration: 600,
      useNativeDriver: true,
    }).start();

    // Continuous rotation for background elements
    const rotateAnimation = Animated.loop(
      Animated.timing(rotateAnim, {
        toValue: 1,
        duration: 20000,
        useNativeDriver: true,
      })
    );
    rotateAnimation.start();

    // Pulse animation for logo
    const pulseAnimation = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.1,
          duration: 2000,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 2000,
          useNativeDriver: true,
        }),
      ])
    );
    pulseAnimation.start();

    return () => {
      rotateAnimation.stop();
      pulseAnimation.stop();
    };
  }, [currentScreen]);

  const spin = rotateAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  return (
    <View style={[styles.container, { backgroundColor: currentData.backgroundColor }]}>
      <StatusBar barStyle="light-content" backgroundColor={currentData.backgroundColor} />
      
      {/* Animated Background Elements */}
      <Animated.View 
        style={[
          styles.backgroundCircle1, 
          { 
            backgroundColor: currentData.accentColor,
            opacity: 0.1,
            transform: [{ rotate: spin }]
          }
        ]} 
      />
      <Animated.View 
        style={[
          styles.backgroundCircle2, 
          { 
            backgroundColor: currentData.accentColor,
            opacity: 0.05,
            transform: [{ rotate: spin }]
          }
        ]} 
      />
      <Animated.View 
        style={[
          styles.backgroundCircle3, 
          { 
            backgroundColor: currentData.accentColor,
            opacity: 0.08,
            transform: [{ rotate: spin }]
          }
        ]} 
      />
      

      {/* Main Content */}
      <Animated.View 
        style={[
          styles.content,
          {
            opacity: fadeAnim,
            transform: [
              { scale: scaleAnim },
              { translateY: slideAnim }
            ]
          }
        ]}
      >
        {/* Logo Section */}
        <Animated.View 
          style={[
            styles.logoContainer,
            { transform: [{ scale: pulseAnim }] }
          ]}
        >
          <View style={[styles.logoCircle, { backgroundColor: currentData.accentColor }]}>
            <Image 
              source={require('../../images/logo.png')} 
              style={styles.logoImage}
              resizeMode="contain"
            />
          </View>
        </Animated.View>

        {/* Text Content */}
        <Animated.View 
          style={[
            styles.textContainer,
            {
              opacity: fadeAnim,
              transform: [{ translateY: slideAnim }]
            }
          ]}
        >
          <Text style={[styles.title, { color: currentData.accentColor }]}>
            {currentData.title}
          </Text>
          <Text style={[styles.subtitle, { color: currentData.accentColor }]}>
            {currentData.subtitle}
          </Text>
          <Text style={[styles.description, { color: currentData.accentColor }]}>
            {currentData.description}
          </Text>
        </Animated.View>
      </Animated.View>

      {/* Navigation */}
      <View style={styles.navigation}>
        {/* Dots Indicator */}
        <View style={styles.dotsContainer}>
          {onboardingData.map((_, index) => (
            <View
              key={index}
              style={[
                styles.dot,
                {
                  backgroundColor: index === currentScreen ? currentData.accentColor : 'rgba(255, 255, 255, 0.3)',
                },
              ]}
            />
          ))}
        </View>

        {/* Navigation Buttons */}
        {currentScreen === 0 ? (
          // First screen - Next button centered over skip
          <View style={styles.firstScreenContainer}>
            <TouchableOpacity
              style={[styles.nextButton, { backgroundColor: currentData.accentColor }]}
              onPress={nextScreen}
            >
              <Text style={[styles.nextButtonText, { color: currentData.backgroundColor }]}>
                Next
              </Text>
              <FontAwesomeIcon icon={faArrowRight} size={14} color={currentData.backgroundColor} />
            </TouchableOpacity>
            
            {/* Skip Button - Below Next Button */}
            <TouchableOpacity style={styles.skipButton} onPress={skipOnboarding}>
              <Text style={[styles.skipText, { color: currentData.accentColor }]}>Skip</Text>
            </TouchableOpacity>
          </View>
        ) : (
          // Other screens - Normal layout
          <>
            <View style={styles.buttonContainer}>
              {currentScreen > 0 && (
                <TouchableOpacity style={styles.navButton} onPress={prevScreen}>
                  <FontAwesomeIcon icon={faArrowLeft} size={16} color={currentData.accentColor} />
                  <Text style={[styles.navButtonText, { color: currentData.accentColor }]}>Back</Text>
                </TouchableOpacity>
              )}

              <TouchableOpacity
                style={[styles.nextButton, { backgroundColor: currentData.accentColor }]}
                onPress={nextScreen}
              >
                <Text style={[styles.nextButtonText, { color: currentData.backgroundColor }]}>
                  {currentScreen === onboardingData.length - 1 ? 'Get Started' : 'Next'}
                </Text>
                {currentScreen === onboardingData.length - 1 ? (
                  <FontAwesomeIcon icon={faCheck} size={14} color={currentData.backgroundColor} />
                ) : (
                  <FontAwesomeIcon icon={faArrowRight} size={14} color={currentData.backgroundColor} />
                )}
              </TouchableOpacity>
            </View>

            {/* Skip Button - Bottom Center */}
            <TouchableOpacity style={styles.skipButton} onPress={skipOnboarding}>
              <Text style={[styles.skipText, { color: currentData.accentColor }]}>Skip</Text>
            </TouchableOpacity>
          </>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    position: 'relative',
  },
  backgroundCircle1: {
    position: 'absolute',
    width: 200,
    height: 200,
    borderRadius: 100,
    top: -50,
    right: -50,
  },
  backgroundCircle2: {
    position: 'absolute',
    width: 150,
    height: 150,
    borderRadius: 75,
    bottom: 100,
    left: -30,
  },
  backgroundCircle3: {
    position: 'absolute',
    width: 100,
    height: 100,
    borderRadius: 50,
    top: height * 0.3,
    right: 20,
  },
  skipButton: {
    alignItems: 'center',
    marginTop: 20,
    paddingVertical: 8,
    paddingHorizontal: 16,
  },
  skipText: {
    fontSize: 14,
    fontWeight: '500',
    opacity: 0.7,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
  },
  logoContainer: {
    alignItems: 'center',
    marginBottom: 60,
  },
  logoCircle: {
    width: 120,
    height: 120,
    borderRadius: 60,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    elevation: 8,
  },
  logoImage: {
    width: 80,
    height: 80,
  },
  textContainer: {
    alignItems: 'center',
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 16,
    letterSpacing: 0.5,
  },
  subtitle: {
    fontSize: 20,
    fontWeight: '600',
    textAlign: 'center',
    marginBottom: 24,
    opacity: 0.9,
  },
  description: {
    fontSize: 16,
    textAlign: 'center',
    lineHeight: 24,
    opacity: 0.8,
    maxWidth: 300,
  },
  navigation: {
    paddingBottom: 50,
    paddingHorizontal: 40,
  },
  firstScreenContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  dotsContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginBottom: 40,
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginHorizontal: 5,
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  navButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 16,
  },
  navButtonText: {
    fontSize: 14,
    fontWeight: '500',
    marginLeft: 6,
  },
  nextButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 25,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 2,
  },
  nextButtonText: {
    fontSize: 16,
    fontWeight: '600',
    marginRight: 6,
  },
});

export default OnboardingScreen;

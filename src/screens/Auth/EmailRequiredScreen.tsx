// Email Required Screen
import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  TouchableOpacity,
  StatusBar,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';

const EmailRequiredScreen: React.FC = () => {
  const navigation = useNavigation();

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#FF9D00" />
      
      {/* Header with Logo */}
      <View style={styles.header}>
        <Image 
          source={require('../../images/logo.png')} 
          style={styles.logoImage} 
          resizeMode="contain" 
        />
        <Text style={styles.title}>Email Required</Text>
        <Text style={styles.subtitle}>Please provide your email to continue</Text>
      </View>

      {/* Content */}
      <View style={styles.content}>
        <Text style={styles.message}>
          To access your account and continue using ForumGo Pro, please provide a valid email address.
        </Text>
        
        <Text style={styles.description}>
          Your email is required for:
          {'\n'}• Account security
          {'\n'}• Password recovery
          {'\n'}• Important notifications
          {'\n'}• Survey data backup
        </Text>
      </View>

      {/* Action Button */}
      <TouchableOpacity
        style={styles.button}
        onPress={() => navigation.goBack()}
      >
        <Text style={styles.buttonText}>Go Back</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FF9D00',
    paddingHorizontal: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    alignItems: 'center',
    marginBottom: 40,
  },
  logoImage: {
    width: 80,
    height: 80,
    marginBottom: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#000000',
    textAlign: 'center',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#000000',
    textAlign: 'center',
    opacity: 0.8,
  },
  content: {
    alignItems: 'center',
    marginBottom: 40,
  },
  message: {
    fontSize: 16,
    color: '#000000',
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 20,
  },
  description: {
    fontSize: 14,
    color: '#000000',
    textAlign: 'center',
    lineHeight: 22,
    opacity: 0.8,
  },
  button: {
    backgroundColor: '#000000',
    borderRadius: 8,
    paddingVertical: 16,
    paddingHorizontal: 32,
    minWidth: 200,
    alignItems: 'center',
  },
  buttonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FF9D00',
  },
});

export default EmailRequiredScreen;

// Password Reset Email Sent Screen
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
import { FontAwesomeIcon } from '@fortawesome/react-native-fontawesome';
import { faCheckCircle, faEnvelope, faArrowLeft } from '@fortawesome/free-solid-svg-icons';

interface PasswordResetEmailSentScreenProps {
  email?: string;
}

const PasswordResetEmailSentScreen: React.FC<PasswordResetEmailSentScreenProps> = ({ email }) => {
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
        <Text style={styles.title}>Email Sent!</Text>
        <Text style={styles.subtitle}>Check your inbox</Text>
      </View>

      {/* Success Icon */}
      <View style={styles.iconContainer}>
        <FontAwesomeIcon icon={faCheckCircle} size={60} color="#34C759" />
      </View>

      {/* Content */}
      <View style={styles.content}>
        <Text style={styles.message}>
          Password reset instructions have been sent to:
        </Text>
        
        {email && (
          <Text style={styles.emailText}>{email}</Text>
        )}
        
        <Text style={styles.description}>
          Please check your email and follow the instructions to reset your password. 
          The link will expire in 1 hour for security reasons.
        </Text>

        <View style={styles.infoContainer}>
          <FontAwesomeIcon icon={faEnvelope} size={16} color="#000000" />
          <Text style={styles.infoText}>
            Didn't receive the email? Check your spam folder or try again.
          </Text>
        </View>
      </View>

      {/* Action Buttons */}
      <View style={styles.buttonContainer}>
        <TouchableOpacity
          style={styles.primaryButton}
          onPress={() => navigation.navigate('Login' as never)}
        >
          <Text style={styles.primaryButtonText}>Back to Login</Text>
        </TouchableOpacity>
        
        <TouchableOpacity
          style={styles.secondaryButton}
          onPress={() => navigation.goBack()}
        >
          <FontAwesomeIcon icon={faArrowLeft} size={16} color="#000000" />
          <Text style={styles.secondaryButtonText}>Try Again</Text>
        </TouchableOpacity>
      </View>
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
    marginBottom: 30,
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
  iconContainer: {
    marginBottom: 30,
  },
  content: {
    alignItems: 'center',
    marginBottom: 40,
    width: '100%',
  },
  message: {
    fontSize: 16,
    color: '#000000',
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 10,
  },
  emailText: {
    fontSize: 16,
    color: '#000000',
    fontWeight: '600',
    textAlign: 'center',
    marginBottom: 20,
    backgroundColor: 'rgba(0, 0, 0, 0.1)',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
  },
  description: {
    fontSize: 14,
    color: '#000000',
    textAlign: 'center',
    lineHeight: 22,
    opacity: 0.8,
    marginBottom: 20,
  },
  infoContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.1)',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 8,
    width: '100%',
  },
  infoText: {
    fontSize: 12,
    color: '#000000',
    marginLeft: 8,
    flex: 1,
    lineHeight: 18,
  },
  buttonContainer: {
    width: '100%',
    alignItems: 'center',
  },
  primaryButton: {
    backgroundColor: '#000000',
    borderRadius: 8,
    paddingVertical: 16,
    paddingHorizontal: 32,
    minWidth: 200,
    alignItems: 'center',
    marginBottom: 16,
  },
  primaryButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FF9D00',
  },
  secondaryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 24,
  },
  secondaryButtonText: {
    fontSize: 14,
    color: '#000000',
    marginLeft: 8,
    fontWeight: '500',
  },
});

export default PasswordResetEmailSentScreen;

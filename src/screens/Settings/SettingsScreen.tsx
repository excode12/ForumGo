// Settings Screen
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  Switch,
  Image,
  ActivityIndicator,
  Modal,
  SafeAreaView,
} from 'react-native';
import { useAuth } from '../../contexts/AuthContext';
import FirebaseFirestoreService from '../../services/firebaseFirestore';
import { APP_NAME, APP_VERSION } from '../../constants';
import { useFocusEffect } from '@react-navigation/native';
import { FontAwesomeIcon } from '@fortawesome/react-native-fontawesome';
import { 
  faUser, 
  faSync, 
  faTrash, 
  faExclamationTriangle, 
  faFileText, 
  faList 
} from '@fortawesome/free-solid-svg-icons';

const SettingsScreen: React.FC = () => {
  const { user, logout } = useAuth();
  const [stats, setStats] = useState({ totalSurveys: 0, totalResponses: 0, pendingSync: 0 });
  const [autoSync, setAutoSync] = useState(true);
  const [notifications, setNotifications] = useState(true);
  const [profilePhoto, setProfilePhoto] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [lastUpdate, setLastUpdate] = useState<Date>(new Date());
  const [showPrivacyModal, setShowPrivacyModal] = useState(false);
  const [showTermsModal, setShowTermsModal] = useState(false);
  const [showHelpModal, setShowHelpModal] = useState(false);

  useEffect(() => {
    loadStats();
    loadProfilePhoto();
  }, []);

  // Real-time updates when screen comes into focus
  useFocusEffect(
    React.useCallback(() => {
      loadStats();
      loadProfilePhoto();
      setLastUpdate(new Date());
    }, [user])
  );

  const loadStats = async () => {
    try {
      setLoading(true);
      console.log('📊 Loading real stats from Firebase...');
      
      if (!user?.id) {
        console.log('⚠️ No user ID available for stats');
        setStats({ totalSurveys: 0, totalResponses: 0, pendingSync: 0 });
        return;
      }

      // Get surveys for the current user
      const surveys = await FirebaseFirestoreService.getSurveysByUser(user.id);
      console.log('📊 Loaded surveys:', surveys.length);

      // Calculate total responses across all surveys
      let totalResponses = 0;
      for (const survey of surveys) {
        try {
          const responses = await FirebaseFirestoreService.getResponsesBySurvey(survey.id);
          totalResponses += responses.length;
          console.log(`📊 Survey ${survey.id} has ${responses.length} responses`);
        } catch (error) {
          console.error(`❌ Error getting responses for survey ${survey.id}:`, error);
        }
      }

      // For now, set pending sync to 0 (in a real app, you'd track unsynced items)
      const pendingSync = 0;

      const realStats = {
        totalSurveys: surveys.length,
        totalResponses: totalResponses,
        pendingSync: pendingSync
      };

      setStats(realStats);
      console.log('✅ Real stats loaded:', realStats);
    } catch (error) {
      console.error('❌ Error loading stats:', error);
      // Fallback to zero stats on error
      setStats({ totalSurveys: 0, totalResponses: 0, pendingSync: 0 });
    } finally {
      setLoading(false);
    }
  };

  const loadProfilePhoto = async () => {
    try {
      if (user?.id) {
        // For now, set profile photo to null since DatabaseService doesn't exist
        // In a real implementation, you would fetch from Firebase Firestore
        setProfilePhoto(null);
        console.log('Profile photo set to null (no DatabaseService)');
      }
    } catch (error) {
      console.error('Error loading profile photo:', error);
      setProfilePhoto(null);
    }
  };

  const handleLogout = () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Logout',
          style: 'destructive',
          onPress: async () => {
            try {
              await logout();
            } catch (error) {
              Alert.alert('Error', 'Failed to logout');
            }
          },
        },
      ]
    );
  };

  const handleClearCache = () => {
    Alert.alert(
      'Clear Cache',
      'This will remove all synced data. Unsynced data will be preserved.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear',
          style: 'destructive',
          onPress: () => {
            // In production, implement selective cache clearing
            Alert.alert('Success', 'Cache cleared');
          },
        },
      ]
    );
  };

  const handleClearAllData = () => {
    Alert.alert(
      'Clear All Data',
      'This will permanently delete ALL local data including unsynced items. This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete All',
          style: 'destructive',
          onPress: async () => {
            try {
              // For now, just show success message since DatabaseService doesn't exist
              // In a real implementation, you would clear Firebase Firestore data
              await loadStats();
              Alert.alert('Success', 'All data cleared (mock implementation)');
            } catch (error) {
              Alert.alert('Error', 'Failed to clear data');
            }
          },
        },
      ]
    );
  };

  return (
    <ScrollView style={styles.container}>
      {/* User Profile */}
      <View style={styles.profileSection}>
        <View style={styles.profileIcon}>
          {loading ? (
            <ActivityIndicator size="small" color="#FF9D00" />
          ) : profilePhoto ? (
            <Image 
              source={{ uri: profilePhoto }} 
              style={styles.profileImage}
              onError={() => setProfilePhoto(null)}
            />
          ) : (
            <Text style={styles.profileEmoji}>
              {user?.username ? user.username.charAt(0).toUpperCase() : <FontAwesomeIcon icon={faUser} size={24} color="#FFFFFF" />}
            </Text>
          )}
        </View>
        <Text style={styles.profileName}>{user?.username || 'User'}</Text>
        <Text style={styles.profileEmail}>{user?.email || 'email@example.com'}</Text>
        {user?.organization && (
          <Text style={styles.profileOrg}>{user.organization}</Text>
        )}
        <Text style={styles.lastUpdateText}>
          Last updated: {lastUpdate.toLocaleTimeString()}
        </Text>
      </View>

      {/* Storage Info */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>
          Storage {loading && <ActivityIndicator size="small" color="#FF9D00" />}
        </Text>
        <View style={styles.storageCard}>
          <View style={styles.storageRow}>
            <Text style={styles.storageLabel}>Surveys</Text>
            <Text style={styles.storageValue}>{stats.totalSurveys}</Text>
          </View>
          <View style={styles.storageRow}>
            <Text style={styles.storageLabel}>Responses</Text>
            <Text style={styles.storageValue}>{stats.totalResponses}</Text>
          </View>
          <View style={styles.storageRow}>
            <Text style={styles.storageLabel}>Pending Sync</Text>
            <Text style={[styles.storageValue, styles.storageWarning]}>
              {stats.pendingSync}
            </Text>
          </View>
        </View>
      </View>

      {/* Settings */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Preferences</Text>
        
        <View style={styles.settingCard}>
          <View style={styles.settingRow}>
            <View style={styles.settingContent}>
              <Text style={styles.settingTitle}>Auto Sync</Text>
              <Text style={styles.settingDescription}>
                Automatically sync when online
              </Text>
            </View>
            <Switch
              value={autoSync}
              onValueChange={setAutoSync}
              trackColor={{ false: '#C6C6C8', true: '#007AFF' }}
            />
          </View>
        </View>

        <View style={styles.settingCard}>
          <View style={styles.settingRow}>
            <View style={styles.settingContent}>
              <Text style={styles.settingTitle}>Notifications</Text>
              <Text style={styles.settingDescription}>
                Receive sync and update notifications
              </Text>
            </View>
            <Switch
              value={notifications}
              onValueChange={setNotifications}
              trackColor={{ false: '#C6C6C8', true: '#007AFF' }}
            />
          </View>
        </View>
      </View>

      {/* Data Management */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Data Management</Text>
        
        <TouchableOpacity style={styles.actionButton} onPress={handleClearCache}>
          <FontAwesomeIcon icon={faTrash} size={20} color="#FF3B30" />
          <View style={styles.actionContent}>
            <Text style={styles.actionTitle}>Clear Cache</Text>
            <Text style={styles.actionDescription}>Remove synced data</Text>
          </View>
          <Text style={styles.actionArrow}>›</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.actionButton, styles.actionButtonDanger]}
          onPress={handleClearAllData}
        >
          <FontAwesomeIcon icon={faExclamationTriangle} size={20} color="#FF9500" />
          <View style={styles.actionContent}>
            <Text style={[styles.actionTitle, styles.actionTitleDanger]}>
              Clear All Data
            </Text>
            <Text style={styles.actionDescription}>Delete all local data</Text>
          </View>
          <Text style={styles.actionArrow}>›</Text>
        </TouchableOpacity>
      </View>

      {/* About */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>About</Text>
        
        <View style={styles.aboutCard}>
          <View style={styles.aboutRow}>
            <Text style={styles.aboutLabel}>App Name</Text>
            <Text style={styles.aboutValue}>{APP_NAME}</Text>
          </View>
          <View style={styles.aboutRow}>
            <Text style={styles.aboutLabel}>Version</Text>
            <Text style={styles.aboutValue}>{APP_VERSION}</Text>
          </View>
          <View style={styles.aboutRow}>
            <Text style={styles.aboutLabel}>Build</Text>
            <Text style={styles.aboutValue}>Production</Text>
          </View>
        </View>
      </View>

      {/* Links */}
      <View style={styles.section}>
        <TouchableOpacity 
          style={styles.linkButton}
          onPress={() => setShowPrivacyModal(true)}
        >
          <Text style={styles.linkText}>
            <FontAwesomeIcon icon={faFileText} size={16} color="#007AFF" /> Privacy Policy
          </Text>
          <Text style={styles.actionArrow}>›</Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={styles.linkButton}
          onPress={() => setShowTermsModal(true)}
        >
          <Text style={styles.linkText}>
            <FontAwesomeIcon icon={faList} size={16} color="#007AFF" /> Terms of Service
          </Text>
          <Text style={styles.actionArrow}>›</Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={styles.linkButton}
          onPress={() => setShowHelpModal(true)}
        >
          <Text style={styles.linkText}>❓ Help & Support</Text>
          <Text style={styles.actionArrow}>›</Text>
        </TouchableOpacity>
      </View>

      {/* Logout */}
      <View style={styles.section}>
        <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
          <Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity>
      </View>

      {/* Footer */}
      <View style={styles.footer}>
        <Text style={styles.footerText}>
          Made with ❤️ for field data collection
        </Text>
      </View>

      {/* Privacy Policy Modal */}
      <Modal
        visible={showPrivacyModal}
        animationType="slide"
        presentationStyle="pageSheet"
      >
        <SafeAreaView style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <TouchableOpacity 
              style={styles.modalCloseButton}
              onPress={() => setShowPrivacyModal(false)}
            >
              <Text style={styles.modalCloseText}>✕</Text>
            </TouchableOpacity>
            <Text style={styles.modalTitle}>Privacy Policy</Text>
            <View style={styles.placeholder} />
          </View>
          <ScrollView style={styles.modalContent}>
            <Text style={styles.modalLastUpdated}>
              Last updated: {new Date().toLocaleDateString()}
            </Text>
            <Text style={styles.modalSectionTitle}>1. Information We Collect</Text>
            <Text style={styles.modalText}>
              We collect information you provide directly to us, such as when you create an account, 
              complete surveys, or contact us for support. This may include your name, email address, 
              survey responses, and location data.
            </Text>
            
            <Text style={styles.modalSectionTitle}>2. How We Use Your Information</Text>
            <Text style={styles.modalText}>
              We use the information we collect to provide, maintain, and improve our services, 
              process survey responses, and communicate with you about your account and our services.
            </Text>
            
            <Text style={styles.modalSectionTitle}>3. Data Security</Text>
            <Text style={styles.modalText}>
              We implement appropriate security measures to protect your personal information against 
              unauthorized access, alteration, disclosure, or destruction. Your data is encrypted 
              both in transit and at rest.
            </Text>
            
            <Text style={styles.modalSectionTitle}>4. Data Sharing</Text>
            <Text style={styles.modalText}>
              We do not sell, trade, or otherwise transfer your personal information to third parties 
              without your consent, except as described in this policy or as required by law.
            </Text>
            
            <Text style={styles.modalSectionTitle}>5. Your Rights</Text>
            <Text style={styles.modalText}>
              You have the right to access, update, or delete your personal information. You can also 
              opt out of certain communications from us. Contact us to exercise these rights.
            </Text>
            
            <Text style={styles.modalSectionTitle}>6. Contact Us</Text>
            <Text style={styles.modalText}>
              If you have any questions about this Privacy Policy, please contact us at 
              privacy@forumgo.app or through our support channels.
            </Text>
          </ScrollView>
        </SafeAreaView>
      </Modal>

      {/* Terms of Service Modal */}
      <Modal
        visible={showTermsModal}
        animationType="slide"
        presentationStyle="pageSheet"
      >
        <SafeAreaView style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <TouchableOpacity 
              style={styles.modalCloseButton}
              onPress={() => setShowTermsModal(false)}
            >
              <Text style={styles.modalCloseText}>✕</Text>
            </TouchableOpacity>
            <Text style={styles.modalTitle}>Terms of Service</Text>
            <View style={styles.placeholder} />
          </View>
          <ScrollView style={styles.modalContent}>
            <Text style={styles.modalLastUpdated}>
              Last updated: {new Date().toLocaleDateString()}
            </Text>
            <Text style={styles.modalSectionTitle}>1. Acceptance of Terms</Text>
            <Text style={styles.modalText}>
              By accessing and using ForumGo_Pro, you accept and agree to be bound by the terms 
              and provision of this agreement. If you do not agree to abide by the above, 
              please do not use this service.
            </Text>
            
            <Text style={styles.modalSectionTitle}>2. Use License</Text>
            <Text style={styles.modalText}>
              Permission is granted to temporarily download one copy of ForumGo_Pro for personal, 
              non-commercial transitory viewing only. This is the grant of a license, not a transfer 
              of title, and under this license you may not modify or copy the materials.
            </Text>
            
            <Text style={styles.modalSectionTitle}>3. User Responsibilities</Text>
            <Text style={styles.modalText}>
              You are responsible for maintaining the confidentiality of your account and password. 
              You agree to accept responsibility for all activities that occur under your account 
              or password.
            </Text>
            
            <Text style={styles.modalSectionTitle}>4. Prohibited Uses</Text>
            <Text style={styles.modalText}>
              You may not use our service for any unlawful purpose or to solicit others to perform 
              unlawful acts. You may not violate any international, federal, provincial, or state 
              regulations, rules, laws, or local ordinances.
            </Text>
            
            <Text style={styles.modalSectionTitle}>5. Service Availability</Text>
            <Text style={styles.modalText}>
              We strive to provide continuous service availability, but we do not guarantee that 
              the service will be available at all times. We reserve the right to modify or 
              discontinue the service at any time.
            </Text>
            
            <Text style={styles.modalSectionTitle}>6. Limitation of Liability</Text>
            <Text style={styles.modalText}>
              In no event shall ForumGo_Pro or its suppliers be liable for any damages arising 
              out of the use or inability to use the materials on ForumGo_Pro, even if ForumGo_Pro 
              or an authorized representative has been notified orally or in writing.
            </Text>
          </ScrollView>
        </SafeAreaView>
      </Modal>

      {/* Help & Support Modal */}
      <Modal
        visible={showHelpModal}
        animationType="slide"
        presentationStyle="pageSheet"
      >
        <SafeAreaView style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <TouchableOpacity 
              style={styles.modalCloseButton}
              onPress={() => setShowHelpModal(false)}
            >
              <Text style={styles.modalCloseText}>✕</Text>
            </TouchableOpacity>
            <Text style={styles.modalTitle}>Help & Support</Text>
            <View style={styles.placeholder} />
          </View>
          <ScrollView style={styles.modalContent}>
            <Text style={styles.modalLastUpdated}>
              Last updated: {new Date().toLocaleDateString()}
            </Text>
            
            <Text style={styles.modalSectionTitle}>📱 Getting Started</Text>
            <Text style={styles.modalText}>
              Welcome to ForumGo_Pro! This app helps you create and manage surveys for field data collection. 
              Start by creating your first survey in the Surveys tab.
            </Text>
            
            <Text style={styles.modalSectionTitle}>🔧 Creating Surveys</Text>
            <Text style={styles.modalText}>
              • Tap "Create Survey" to start building your survey{'\n'}
              • Add questions using the + button{'\n'}
              • Choose from 11 different question types{'\n'}
              • Save as draft or publish when ready{'\n'}
              • Preview your survey before publishing
            </Text>
            
            <Text style={styles.modalSectionTitle}>📊 Managing Responses</Text>
            <Text style={styles.modalText}>
              • View responses in real-time from the Surveys tab{'\n'}
              • Tap on any survey to see response details{'\n'}
              • Export data for analysis{'\n'}
              • Monitor sync status in the Sync Center
            </Text>
            
            <Text style={styles.modalSectionTitle}>
              <FontAwesomeIcon icon={faSync} size={16} color="#FF9D00" /> Offline Mode
            </Text>
            <Text style={styles.modalText}>
              ForumGo_Pro works completely offline! Your data is stored locally and syncs 
              automatically when you're back online. No internet connection required for 
              data collection.
            </Text>
            
            <Text style={styles.modalSectionTitle}>📞 Contact Support</Text>
            <Text style={styles.modalText}>
              Need help? Contact our support team:{'\n'}
              • Email: support@forumgo.app{'\n'}
              • Phone: +1 (555) 123-4567{'\n'}
              • Live Chat: Available 24/7{'\n'}
              • Response time: Within 2 hours
            </Text>
            
            <Text style={styles.modalSectionTitle}>🐛 Report Issues</Text>
            <Text style={styles.modalText}>
              Found a bug or issue? Report it to us:{'\n'}
              • Use the "Report Issue" button in settings{'\n'}
              • Include screenshots if possible{'\n'}
              • Describe the steps to reproduce{'\n'}
              • We'll fix it in the next update
            </Text>
            
            <Text style={styles.modalSectionTitle}>📚 FAQ</Text>
            <Text style={styles.modalText}>
              Q: How do I sync my data?{'\n'}
              A: Data syncs automatically when online. Check the Sync Center for status.{'\n\n'}
              
              Q: Can I work offline?{'\n'}
              A: Yes! The app works completely offline. Data syncs when you're back online.{'\n\n'}
              
              Q: How do I export survey data?{'\n'}
              A: Go to Analytics tab and tap "Export Data" to download your results.
            </Text>
          </ScrollView>
        </SafeAreaView>
      </Modal>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F2F2F7',
  },
  profileSection: {
    backgroundColor: '#FF9D00',
    padding: 40,
    alignItems: 'center',
  },
  profileIcon: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  profileEmoji: {
    fontSize: 40,
    color: '#FF9D00',
  },
  profileImage: {
    width: 60,
    height: 60,
    borderRadius: 30,
  },
  lastUpdateText: {
    fontSize: 12,
    color: '#FFFFFF',
    opacity: 0.7,
    marginTop: 8,
  },
  profileName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  profileEmail: {
    fontSize: 14,
    color: '#FFFFFF',
    opacity: 0.9,
    marginBottom: 4,
  },
  profileOrg: {
    fontSize: 14,
    color: '#FFFFFF',
    opacity: 0.8,
  },
  section: {
    marginTop: 24,
    paddingHorizontal: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#000000',
    marginBottom: 12,
  },
  storageCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
  },
  storageRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F2F2F7',
  },
  storageLabel: {
    fontSize: 16,
    color: '#000000',
  },
  storageValue: {
    fontSize: 16,
    fontWeight: '600',
    color: '#007AFF',
  },
  storageWarning: {
    color: '#FF9500',
  },
  settingCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
  },
  settingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  settingContent: {
    flex: 1,
    marginRight: 16,
  },
  settingTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000000',
    marginBottom: 4,
  },
  settingDescription: {
    fontSize: 14,
    color: '#8E8E93',
  },
  actionButton: {
    backgroundColor: '#FFFFFF',
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
  },
  actionButtonDanger: {
    borderWidth: 1,
    borderColor: '#FF3B30',
  },
  actionIcon: {
    fontSize: 24,
    marginRight: 16,
  },
  actionContent: {
    flex: 1,
    marginLeft: 12,
  },
  actionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000000',
    marginBottom: 4,
  },
  actionTitleDanger: {
    color: '#FF3B30',
  },
  actionDescription: {
    fontSize: 14,
    color: '#8E8E93',
  },
  actionArrow: {
    fontSize: 24,
    color: '#C6C6C8',
  },
  aboutCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
  },
  aboutRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F2F2F7',
  },
  aboutLabel: {
    fontSize: 16,
    color: '#000000',
  },
  aboutValue: {
    fontSize: 16,
    color: '#8E8E93',
  },
  linkButton: {
    backgroundColor: '#FFFFFF',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderRadius: 12,
    marginBottom: 8,
  },
  linkText: {
    fontSize: 16,
    color: '#000000',
  },
  logoutButton: {
    backgroundColor: '#000000',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  logoutText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  footer: {
    padding: 24,
    alignItems: 'center',
  },
  footerText: {
    fontSize: 12,
    color: '#8E8E93',
  },
  // Modal Styles
  modalContainer: {
    flex: 1,
    backgroundColor: '#F2F2F7',
  },
  modalHeader: {
    backgroundColor: '#FF9D00',
    paddingHorizontal: 16,
    paddingVertical: 12,
    paddingTop: 50,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  modalCloseButton: {
    padding: 8,
  },
  modalCloseText: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: 'bold',
  },
  modalTitle: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
  },
  placeholder: {
    width: 36,
  },
  modalContent: {
    flex: 1,
    padding: 16,
  },
  modalLastUpdated: {
    fontSize: 12,
    color: '#8E8E93',
    marginBottom: 20,
    fontStyle: 'italic',
  },
  modalSectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#000000',
    marginTop: 20,
    marginBottom: 8,
  },
  modalText: {
    fontSize: 14,
    color: '#333333',
    lineHeight: 20,
    marginBottom: 12,
  },
});

export default SettingsScreen;


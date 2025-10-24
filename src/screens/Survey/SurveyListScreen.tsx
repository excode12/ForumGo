// Survey List Screen
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  RefreshControl,
  Alert,
  Modal,
} from 'react-native';
import { useNavigation, useFocusEffect, useRoute } from '@react-navigation/native';
import { useAuth } from '../../contexts/AuthContext';
import FirebaseFirestoreService from '../../services/firebaseFirestore';
import EventService from '../../services/eventService';
import { Survey, Response } from '../../types';
import { formatDate, getSyncStatusColor, getSyncStatusLabel } from '../../utils/helpers';
import FloatingCreateButton from '../../components/common/FloatingCreateButton';
import useNetworkStatus from '../../hooks/useNetworkStatus';
import NetworkStatusIndicator from '../../components/common/NetworkStatusIndicator';
import { FontAwesomeIcon } from '@fortawesome/react-native-fontawesome';
import { faCalendar, faEdit, faList, faFolder, faStar, faCheck } from '@fortawesome/free-solid-svg-icons';

const SurveyListScreen: React.FC = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const { user } = useAuth();
  const networkStatus = useNetworkStatus(); // Network status detection
  const [surveys, setSurveys] = useState<Survey[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const initialTab = (route.params as any)?.initialTab || 'all';
  const [selectedTab, setSelectedTab] = useState<'all' | 'draft' | 'published'>(initialTab);
  const [responseCounts, setResponseCounts] = useState<{ [surveyId: string]: number }>({});
  const [showCreateMenu, setShowCreateMenu] = useState(false);

  // Helper function to get survey status color
  const getSurveyStatusColor = (status: string): string => {
    switch (status.toLowerCase()) {
      case 'published':
        return '#34C759'; // Green for published
      case 'draft':
        return '#8E8E93'; // Gray for draft
      case 'archived':
        return '#8E8E93'; // Gray for archived
      default:
        return '#8E8E93'; // Default gray
    }
  };

  const loadResponseCounts = async (surveyList: Survey[]) => {
    try {
      console.log('📊 Loading response counts for surveys...');
      const counts: { [surveyId: string]: number } = {};
      
      for (const survey of surveyList) {
        try {
          // Load actual response count from Firebase
          const responses = await FirebaseFirestoreService.getResponsesBySurvey(survey.id);
          counts[survey.id] = responses.length;
          console.log(`📊 Survey "${survey.title}" has ${responses.length} responses`);
        } catch (error) {
          console.error(`Error loading responses for survey ${survey.id}:`, error);
          counts[survey.id] = 0;
        }
      }
      
      setResponseCounts(counts);
      console.log('✅ Response counts loaded:', counts);
    } catch (error) {
      console.error('Error loading response counts:', error);
    }
  };

  const loadSurveys = React.useCallback(async () => {
    try {
      console.log('🔄 Loading surveys...');
      
      // Load surveys from Firebase
      let data: Survey[] = [];
      if (!user) {
        console.log('❌ No user authenticated, cannot load surveys');
        setSurveys([]);
        return;
      }
      
      if (selectedTab === 'all') {
        console.log('📋 Loading all surveys from Firebase...');
        data = await FirebaseFirestoreService.getSurveysByUser(user.id);
      } else {
        console.log(`📋 Loading surveys with status: ${selectedTab} from Firebase...`);
        const allSurveys = await FirebaseFirestoreService.getSurveysByUser(user.id);
        data = allSurveys.filter(survey => survey.status === selectedTab);
      }
      
      console.log(`✅ Loaded ${data.length} surveys for tab: ${selectedTab}`);
      console.log('📊 Survey data:', data);
      setSurveys(data);
      
      // Load response counts for all surveys
      await loadResponseCounts(data);
    } catch (error) {
      console.error('❌ Error loading surveys:', error);
      // Don't show error alert, just set empty array
      setSurveys([]);
    }
  }, [selectedTab, user]);

  // Load surveys on initial mount and when tab changes
  useEffect(() => {
    loadSurveys();
  }, [loadSurveys]);

  // Set up real-time event listeners
  useEffect(() => {
    console.log('📋 SurveyListScreen: Setting up real-time event listeners');
    
    const handleSurveyUpdate = () => {
      console.log('🔄 SurveyListScreen: Survey update event received');
      console.log('📋 Current tab:', selectedTab);
      loadSurveys();
    };

    const handleResponseCreated = (response: any) => {
      console.log('📊 SurveyListScreen: Response created event received', response.surveyId);
      // Update response count for the specific survey
      setResponseCounts(prevCounts => ({
        ...prevCounts,
        [response.surveyId]: (prevCounts[response.surveyId] || 0) + 1
      }));
    };

    // Listen for real-time events
    EventService.on(EventService.SURVEY_CREATED, handleSurveyUpdate);
    EventService.on(EventService.SURVEY_UPDATED, handleSurveyUpdate);
    EventService.on(EventService.SURVEY_DELETED, handleSurveyUpdate);
    EventService.on(EventService.SURVEY_PUBLISHED, handleSurveyUpdate);
    EventService.on(EventService.RESPONSE_CREATED, handleResponseCreated);
    EventService.on(EventService.DASHBOARD_REFRESH, handleSurveyUpdate);

    // Cleanup listeners on unmount
    return () => {
      console.log('📋 SurveyListScreen: Cleaning up event listeners');
      EventService.off(EventService.SURVEY_CREATED, handleSurveyUpdate);
      EventService.off(EventService.SURVEY_UPDATED, handleSurveyUpdate);
      EventService.off(EventService.SURVEY_DELETED, handleSurveyUpdate);
      EventService.off(EventService.SURVEY_PUBLISHED, handleSurveyUpdate);
      EventService.off(EventService.RESPONSE_CREATED, handleResponseCreated);
      EventService.off(EventService.DASHBOARD_REFRESH, handleSurveyUpdate);
    };
  }, []);

  // Reload surveys whenever screen comes into focus (e.g., after creating a survey)
  useFocusEffect(
    React.useCallback(() => {
      // Load surveys whenever screen comes into focus
      loadSurveys();
      
      // Return cleanup function
      return () => {
        // Optional cleanup
      };
    }, [loadSurveys])
  );

  const onRefresh = async () => {
    setRefreshing(true);
    await loadSurveys();
    setRefreshing(false);
  };

  const handleCreateSurvey = () => {
    setShowCreateMenu(false);
    (navigation as any).navigate('CreateSurvey');
  };

  const handleCreateWithAI = () => {
    setShowCreateMenu(false);
    (navigation as any).navigate('AICreateSurvey');
  };


  const handleDeleteSurvey = (id: string, title: string) => {
    Alert.alert(
      'Delete Survey',
      `Are you sure you want to delete "${title}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              // Delete survey from Firebase Firestore
              console.log('🔥 Firebase: Deleting survey...', id);
              await FirebaseFirestoreService.deleteSurvey(id);
              
              // Emit real-time event for dashboard update
              EventService.emitSurveyDeleted(id);
              
              console.log('✅ Survey deleted successfully');
              loadSurveys();
            } catch (error) {
              console.error('Error deleting survey:', error);
              Alert.alert('Error', 'Failed to delete survey. Please try again.');
            }
          },
        },
      ]
    );
  };

  const handleViewResponses = (surveyId: string, surveyTitle: string) => {
    console.log('📊 Navigating to responses for survey:', surveyId);
    
    // Navigate to the SurveyResponsesScreen (even if 0 responses)
    (navigation as any).navigate('SurveyResponses', { 
      surveyId, 
      surveyTitle 
    });
  };

  const handleEditSurvey = (surveyId: string) => {
    console.log('📝 Editing survey:', surveyId);
    // Navigate to EditSurveyScreen with the survey ID
    (navigation as any).navigate('EditSurvey', { surveyId });
  };

  const renderSurveyItem = ({ item }: { item: Survey }) => {
    const responseCount = responseCounts[item.id] || 0;
    
    return (
      <View style={styles.surveyCard}>
        <TouchableOpacity
          onPress={() => (navigation as any).navigate('PreviewSurvey', { surveyId: item.id })}
          activeOpacity={1}
        >
          <View style={styles.surveyHeader}>
            <Text style={styles.surveyTitle}>{item.title}</Text>
            <View style={styles.headerRight}>
              <TouchableOpacity
                style={styles.responseCountButton}
                onPress={() => handleViewResponses(item.id, item.title)}
                activeOpacity={0.7}
              >
                <Text style={styles.responseCountText}>📊 Responses ({responseCount})</Text>
              </TouchableOpacity>
              <View style={[styles.statusBadge, { backgroundColor: getSurveyStatusColor(item.status) }]}>
                <FontAwesomeIcon 
                  icon={item.status === 'published' ? faCheck : faEdit} 
                  size={10} 
                  color="#FFFFFF" 
                  style={styles.statusIcon}
                />
                <Text style={styles.statusText}>{item.status.toUpperCase()}</Text>
              </View>
            </View>
          </View>

          <Text style={styles.surveyDescription} numberOfLines={2}>
            {item.description}
          </Text>

          <View style={styles.surveyMeta}>
            <View style={styles.metaItem}>
              <FontAwesomeIcon icon={faFolder as any} size={12} color="#8E8E93" />
              <Text style={styles.metaText}>{item.category}</Text>
            </View>
            <View style={styles.metaItem}>
              <FontAwesomeIcon icon={faCalendar as any} size={12} color="#8E8E93" />
              <Text style={styles.metaText}>{formatDate(item.createdAt)}</Text>
            </View>
            <View style={styles.metaItem}>
              <FontAwesomeIcon 
                icon={item.status === 'published' ? faCheck as any : faEdit as any} 
                size={12} 
                color={getSurveyStatusColor(item.status)} 
              />
              <Text style={[styles.metaText, { color: getSurveyStatusColor(item.status) }]}>
                {item.status === 'published' ? 'Published' : 'Draft'}
              </Text>
            </View>
          </View>

          <View style={styles.syncStatus}>
            <Text style={[styles.syncText, { color: getSyncStatusColor(item.syncStatus) }]}>
              {getSyncStatusLabel(item.syncStatus)}
            </Text>
          </View>
        </TouchableOpacity>

        <View style={styles.actions}>
          <TouchableOpacity
            style={[styles.actionButton, styles.actionButtonTake]}
            onPress={() => (navigation as any).navigate('TakeSurvey', { surveyId: item.id })}
          >
            <Text style={[styles.actionText, styles.actionTextTake]}>
              <FontAwesomeIcon icon={faCheck} size={12} color="#FFFFFF" /> Take
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.actionButton, styles.actionButtonEdit]}
            onPress={() => handleEditSurvey(item.id)}
          >
            <Text style={[styles.actionText, styles.actionTextEdit]}>✏️ Edit</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.actionButton, styles.actionButtonDanger]}
            onPress={() => handleDeleteSurvey(item.id, item.title)}
          >
            <Text style={[styles.actionText, styles.actionTextDanger]}>🗑️ Delete</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  const renderEmptyState = () => (
    <View style={styles.emptyState}>
      <FontAwesomeIcon icon={faList} size={48} color="#8E8E93" />
      <Text style={styles.emptyTitle}>No Surveys Yet</Text>
      <Text style={styles.emptyText}>Create your first survey to get started</Text>
    </View>
  );

  return (
    <View style={styles.container}>
      {/* Top Navigation Bar */}
      <View style={styles.topNavBar}>
        <Text style={styles.topNavTitle}>Surveys</Text>
      </View>

      {/* Network Status Indicator */}
      <NetworkStatusIndicator 
        networkStatus={networkStatus} 
        showDetails={false}
      />

      {/* Tabs */}
      <View style={styles.tabs}>
        <TouchableOpacity
          style={[styles.tab, selectedTab === 'all' && styles.tabActive]}
          onPress={() => setSelectedTab('all')}
        >
          <Text style={[styles.tabText, selectedTab === 'all' && styles.tabTextActive]}>
            All
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, selectedTab === 'draft' && styles.tabActive]}
          onPress={() => setSelectedTab('draft')}
        >
          <Text style={[styles.tabText, selectedTab === 'draft' && styles.tabTextActive]}>
            Drafts
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, selectedTab === 'published' && styles.tabActive]}
          onPress={() => setSelectedTab('published')}
        >
          <Text style={[styles.tabText, selectedTab === 'published' && styles.tabTextActive]}>
            Published
          </Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={surveys}
        renderItem={renderSurveyItem}
        keyExtractor={(item) => item.id}
        contentContainerStyle={surveys.length === 0 ? styles.listEmpty : styles.list}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        ListEmptyComponent={renderEmptyState}
      />

      {/* Floating Create Survey Button */}
      <FloatingCreateButton
        onPress={() => setShowCreateMenu(true)}
        icon={faEdit}
        text="Create"
        backgroundColor="#000000"
        textColor="#FFFFFF"
      />

      {/* Create Survey Popup Menu */}
      <Modal
        visible={showCreateMenu}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setShowCreateMenu(false)}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setShowCreateMenu(false)}
        >
          <View style={styles.popupMenu}>
            <TouchableOpacity
              style={styles.menuItem}
              onPress={handleCreateSurvey}
            >
              <FontAwesomeIcon icon={faEdit} size={20} color="#FF9D00" />
              <Text style={styles.menuItemText}>Create Survey</Text>
            </TouchableOpacity>
            
            <TouchableOpacity
              style={styles.menuItem}
              onPress={handleCreateWithAI}
            >
              <FontAwesomeIcon icon={faStar} size={20} color="#FF9D00" />
              <Text style={styles.menuItemText}>Create Survey with AI</Text>
            </TouchableOpacity>
            
          </View>
        </TouchableOpacity>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F2F2F7',
  },
  topNavBar: {
    backgroundColor: '#FF9D00',
    paddingVertical: 14,
    paddingHorizontal: 20,
    paddingTop: 43,
    borderBottomWidth: 1,
    borderBottomColor: '#E68A00',
  },
  topNavTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFFFFF',
    textAlign: 'center',
  },
  tabs: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#C6C6C8',
  },
  tab: {
    flex: 1,
    paddingVertical: 16,
    alignItems: 'center',
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  tabActive: {
    borderBottomColor: '#007AFF',
  },
  tabText: {
    fontSize: 16,
    color: '#8E8E93',
  },
  tabTextActive: {
    color: '#007AFF',
    fontWeight: '600',
  },
  list: {
    padding: 16,
  },
  listEmpty: {
    flexGrow: 1,
  },
  surveyCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
  },
  surveyHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  surveyTitle: {
    flex: 1,
    fontSize: 18,
    fontWeight: '600',
    color: '#000000',
    marginRight: 8,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  responseCountButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    backgroundColor: '#F2F2F7',
    borderWidth: 1,
    borderColor: '#007AFF',
    marginRight: 8,
  },
  responseCountText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#007AFF',
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  statusIcon: {
    marginRight: 4,
  },
  statusText: {
    fontSize: 10,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  surveyDescription: {
    fontSize: 14,
    color: '#8E8E93',
    marginBottom: 12,
  },
  surveyMeta: {
    flexDirection: 'row',
    marginBottom: 12,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 16,
  },
  metaText: {
    fontSize: 12,
    color: '#8E8E93',
    marginLeft: 4,
  },
  syncStatus: {
    marginBottom: 12,
  },
  syncText: {
    fontSize: 12,
    fontWeight: '600',
  },
  actions: {
    flexDirection: 'row',
  },
  actionButton: {
    flex: 1,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 6,
    alignItems: 'center',
    marginHorizontal: 4,
  },
  actionButtonTake: {
    backgroundColor: '#34C759',
  },
  actionButtonEdit: {
    backgroundColor: '#007AFF',
  },
  actionButtonDanger: {
    backgroundColor: '#FF3B30',
    marginRight: 0,
  },
  actionText: {
    fontSize: 12,
    fontWeight: '600',
  },
  actionTextEdit: {
    color: '#FFFFFF',
  },
  actionTextTake: {
    color: '#FFFFFF',
  },
  actionTextDanger: {
    color: '#FFFFFF',
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  emptyIcon: {
    fontSize: 80,
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#000000',
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 16,
    color: '#8E8E93',
    textAlign: 'center',
    marginBottom: 24,
  },
  // Popup Menu Styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  popupMenu: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 20,
    marginHorizontal: 40,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
    minWidth: 250,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
    paddingHorizontal: 12,
    borderRadius: 8,
    marginBottom: 8,
  },
  menuItemText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000000',
    marginLeft: 12,
  },
});

export default SurveyListScreen;


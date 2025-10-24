// Survey Responses Screen - Full Page Modal
import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  RefreshControl,
  Alert,
  Modal,
  ScrollView,
  SafeAreaView,
} from 'react-native';
import { useRoute, useNavigation, useFocusEffect } from '@react-navigation/native';
import FirebaseFirestoreService from '../../services/firebaseFirestore';
import EventService from '../../services/eventService';
import { Response, Survey } from '../../types';
import { formatDateTime } from '../../utils/helpers';
import { FontAwesomeIcon } from '@fortawesome/react-native-fontawesome';
import { faChartBar, faSync } from '@fortawesome/free-solid-svg-icons';

const SurveyResponsesScreen: React.FC = () => {
  const route = useRoute();
  const navigation = useNavigation();
  const surveyId = (route.params as any)?.surveyId;
  const surveyTitle = (route.params as any)?.surveyTitle || 'Survey Responses';

  const [responses, setResponses] = useState<Response[]>([]);
  const [survey, setSurvey] = useState<Survey | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [selectedResponse, setSelectedResponse] = useState<Response | null>(null);
  const [showResponseDetail, setShowResponseDetail] = useState(false);
  const [newResponseCount, setNewResponseCount] = useState(0);

  // Load responses when screen comes into focus
  useFocusEffect(
    useCallback(() => {
      loadResponses();
    }, [surveyId])
  );

  // Set up real-time event listeners for new responses
  useEffect(() => {
    console.log('📊 SurveyResponsesScreen: Setting up real-time event listeners');
    
    const handleResponseCreated = (response: any) => {
      console.log('📊 SurveyResponsesScreen: Response created event received', response.surveyId);
      // Only update if this response is for the current survey
      if (response.surveyId === surveyId) {
        console.log('📊 Adding new response to current survey');
        setResponses(prevResponses => [response, ...prevResponses]);
        setNewResponseCount(prev => prev + 1);
        
        // Clear the new response indicator after 3 seconds
        setTimeout(() => {
          setNewResponseCount(0);
        }, 3000);
      }
    };

    // Listen for response created events
    EventService.on(EventService.RESPONSE_CREATED, handleResponseCreated);

    // Cleanup listener on unmount
    return () => {
      console.log('📊 SurveyResponsesScreen: Cleaning up event listeners');
      EventService.off(EventService.RESPONSE_CREATED, handleResponseCreated);
    };
  }, [surveyId]);

  const loadResponses = async () => {
    try {
      setLoading(true);
      console.log('📊 Loading responses for survey:', surveyId);
      
      // Load survey details from Firebase
      const surveyData = await FirebaseFirestoreService.getSurvey(surveyId);
      if (surveyData) {
        setSurvey(surveyData);
        console.log('✅ Survey loaded:', surveyData.title);
      }

      // Load responses from Firebase
      const responsesData = await FirebaseFirestoreService.getResponsesBySurvey(surveyId);
      setResponses(responsesData);
      
      console.log(`✅ Loaded ${responsesData.length} responses for survey: ${surveyId}`);
    } catch (error) {
      console.error('Error loading responses:', error);
      Alert.alert('Error', 'Failed to load responses');
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadResponses();
    setRefreshing(false);
  };

  const handleResponsePress = (response: Response) => {
    setSelectedResponse(response);
    setShowResponseDetail(true);
  };

  const handleCloseDetail = () => {
    setShowResponseDetail(false);
    setSelectedResponse(null);
  };

  const renderResponseItem = ({ item }: { item: Response }) => {
    const responseDate = new Date(item.completedAt);
    const timeAgo = getTimeAgo(responseDate);

    return (
      <TouchableOpacity
        style={styles.responseCard}
        onPress={() => handleResponsePress(item)}
        activeOpacity={0.7}
      >
        <View style={styles.responseHeader}>
          <View style={styles.responseInfo}>
            <Text style={styles.responseId}>Response #{item.id.slice(-6)}</Text>
            <Text style={styles.responseTime}>{timeAgo}</Text>
          </View>
          <View style={styles.responseMeta}>
            <Text style={styles.answerCount}>
              {item.answers.length} answer{item.answers.length !== 1 ? 's' : ''}
            </Text>
            <View style={[styles.statusBadge, { backgroundColor: getSyncStatusColor(item.syncStatus) }]}>
              <Text style={styles.statusText}>{item.syncStatus.toUpperCase()}</Text>
            </View>
          </View>
        </View>

        <View style={styles.responsePreview}>
          <Text style={styles.previewText}>
            {item.answers.slice(0, 2).map((answer, index) => (
              <Text key={index}>
                {answer.value && typeof answer.value === 'string' && answer.value.length > 50
                  ? `${answer.value.substring(0, 50)}...`
                  : answer.value}
                {index < Math.min(item.answers.length, 2) - 1 ? ' • ' : ''}
              </Text>
            ))}
          </Text>
        </View>

        <View style={styles.responseFooter}>
          <Text style={styles.completedAt}>
            Completed: {formatDateTime(item.completedAt)}
          </Text>
          <Text style={styles.viewDetail}>Tap to view details →</Text>
        </View>
      </TouchableOpacity>
    );
  };

  const renderResponseDetail = () => {
    if (!selectedResponse || !survey) return null;

    return (
      <Modal
        visible={showResponseDetail}
        animationType="slide"
        presentationStyle="pageSheet"
      >
        <SafeAreaView style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <TouchableOpacity onPress={handleCloseDetail} style={styles.closeButton}>
              <Text style={styles.closeButtonText}>✕</Text>
            </TouchableOpacity>
            <Text style={styles.modalTitle}>Response Details</Text>
            <View style={styles.placeholder} />
          </View>

          <ScrollView style={styles.modalContent}>
            <View style={styles.surveyInfo}>
              <Text style={styles.surveyTitle}>{survey.title}</Text>
              <Text style={styles.responseId}>Response #{selectedResponse.id.slice(-6)}</Text>
              <Text style={styles.completedAt}>
                Completed: {formatDateTime(selectedResponse.completedAt)}
              </Text>
            </View>

            <View style={styles.answersSection}>
              <Text style={styles.answersTitle}>Answers:</Text>
              {selectedResponse.answers.map((answer, index) => (
                <View key={index} style={styles.answerItem}>
                  <Text style={styles.answerLabel}>Answer {index + 1}:</Text>
                  <Text style={styles.answerValue}>
                    {typeof answer.value === 'object' 
                      ? JSON.stringify(answer.value, null, 2)
                      : String(answer.value)
                    }
                  </Text>
                </View>
              ))}
            </View>
          </ScrollView>
        </SafeAreaView>
      </Modal>
    );
  };

  const getTimeAgo = (date: Date): string => {
    const now = new Date();
    const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);
    
    if (diffInSeconds < 60) return 'Just now';
    if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}m ago`;
    if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)}h ago`;
    return `${Math.floor(diffInSeconds / 86400)}d ago`;
  };

  const getSyncStatusColor = (status: string): string => {
    switch (status) {
      case 'synced': return '#34C759';
      case 'pending': return '#FF9500';
      case 'failed': return '#FF3B30';
      default: return '#8E8E93';
    }
  };

  const renderEmptyState = () => (
    <View style={styles.emptyState}>
      <FontAwesomeIcon icon={faChartBar} size={48} color="#8E8E93" />
      <Text style={styles.emptyTitle}>No Responses Yet</Text>
      <Text style={styles.emptyText}>
        This survey hasn't received any responses yet.{'\n'}
        Share the survey to start collecting data.
      </Text>
    </View>
  );

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>Loading responses...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => {
            if (navigation.canGoBack()) {
              navigation.goBack();
            } else {
              navigation.navigate('Main');
            }
          }}
        >
          <Text style={styles.backButtonText}>← Back</Text>
        </TouchableOpacity>
        <View style={styles.headerContent}>
          <Text style={styles.headerTitle}>{surveyTitle}</Text>
          <View style={styles.headerSubtitleContainer}>
          <Text style={styles.headerSubtitle}>
            {responses.length} response{responses.length !== 1 ? 's' : ''}
          </Text>
            {newResponseCount > 0 && (
              <View style={styles.newResponseIndicator}>
                <Text style={styles.newResponseText}>
                  +{newResponseCount} new
                </Text>
              </View>
            )}
          </View>
        </View>
        <TouchableOpacity
          style={styles.refreshButton}
          onPress={onRefresh}
        >
          <FontAwesomeIcon icon={faSync} size={16} color="#FF9D00" />
        </TouchableOpacity>
      </View>

      {/* Responses List */}
      <FlatList
        data={responses}
        renderItem={renderResponseItem}
        keyExtractor={(item) => item.id}
        contentContainerStyle={responses.length === 0 ? styles.listEmpty : styles.list}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        ListEmptyComponent={renderEmptyState}
        showsVerticalScrollIndicator={false}
      />

      {/* Response Detail Modal */}
      {renderResponseDetail()}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
  },
  loadingText: {
    fontSize: 16,
    color: '#000000',
    fontWeight: '600',
  },
  header: {
    backgroundColor: '#FF9D00',
    paddingHorizontal: 16,
    paddingVertical: 12,
    paddingTop: 50,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  backButton: {
    padding: 8,
  },
  backButtonText: {
    color: '#000000',
    fontSize: 24,
    fontWeight: 'bold',
  },
  headerContent: {
    flex: 1,
    alignItems: 'center',
  },
  headerTitle: {
    color: '#000000',
    fontSize: 18,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  headerSubtitle: {
    color: '#000000',
    fontSize: 14,
    opacity: 0.9,
    marginTop: 2,
  },
  refreshButton: {
    padding: 8,
  },
  refreshButtonText: {
    color: '#FFFFFF',
    fontSize: 20,
  },
  list: {
    padding: 16,
  },
  listEmpty: {
    flexGrow: 1,
  },
  responseCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  responseHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  responseInfo: {
    flex: 1,
  },
  responseId: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000000',
    marginBottom: 4,
  },
  responseTime: {
    fontSize: 12,
    color: '#8E8E93',
  },
  responseMeta: {
    alignItems: 'flex-end',
  },
  answerCount: {
    fontSize: 12,
    color: '#8E8E93',
    marginBottom: 4,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  statusText: {
    fontSize: 10,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  responsePreview: {
    marginBottom: 12,
  },
  previewText: {
    fontSize: 14,
    color: '#666666',
    lineHeight: 20,
  },
  responseFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  completedAt: {
    fontSize: 12,
    color: '#8E8E93',
  },
  viewDetail: {
    fontSize: 12,
    color: '#007AFF',
    fontWeight: '600',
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
    lineHeight: 24,
  },
  // Modal Styles
  modalContainer: {
    flex: 1,
    backgroundColor: '#FFFFFF',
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
  closeButton: {
    padding: 8,
  },
  closeButtonText: {
    color: '#000000',
    fontSize: 20,
    fontWeight: 'bold',
  },
  modalTitle: {
    color: '#000000',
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
  surveyInfo: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
  },
  surveyTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#000000',
    marginBottom: 8,
  },
  answersSection: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
  },
  answersTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000000',
    marginBottom: 12,
  },
  answerItem: {
    marginBottom: 16,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E5EA',
  },
  answerLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#8E8E93',
    marginBottom: 4,
  },
  answerValue: {
    fontSize: 16,
    color: '#000000',
    lineHeight: 22,
  },
  headerSubtitleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  newResponseIndicator: {
    backgroundColor: '#4CAF50',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 12,
  },
  newResponseText: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
});

export default SurveyResponsesScreen;

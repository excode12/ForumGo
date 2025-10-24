// Create Survey Screen
import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  Animated,
  PanResponder,
  Dimensions,
  Modal,
  Switch,
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { Survey, Question, QuestionType } from '../../types';
import { useAuth } from '../../contexts/AuthContext';
import FirebaseFirestoreService from '../../services/firebaseFirestore';
import EventService from '../../services/eventService';
import { generateId } from '../../utils/helpers';
import { SURVEY_CATEGORIES, QUESTION_TYPES } from '../../constants';
import { FontAwesomeIcon } from '@fortawesome/react-native-fontawesome';
import { 
  faCheck, 
  faTimes, 
  faEdit, 
  faPlus, 
  faList, 
  faComment, 
  faEnvelope, 
  faAt 
} from '@fortawesome/free-solid-svg-icons';
import LoadingPopup from '../../components/common/LoadingPopup';

const CreateSurveyScreen: React.FC = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const { user } = useAuth();
  const routeSurveyId = (route.params as any)?.surveyId;
  const aiGeneratedSurvey = (route.params as any)?.aiGeneratedSurvey;
  const aiGeneratedQuestions = (route.params as any)?.aiGeneratedQuestions;
  const isFromAI = (route.params as any)?.isFromAI;

  const [surveyId, setSurveyId] = useState<string | undefined>(routeSurveyId);
  const [title, setTitle] = useState(aiGeneratedSurvey?.title || '');
  const [description, setDescription] = useState(aiGeneratedSurvey?.description || '');
  const [category, setCategory] = useState(aiGeneratedSurvey?.category || SURVEY_CATEGORIES[0]);
  const [targetGroup, setTargetGroup] = useState('');
  const [questions, setQuestions] = useState<Question[]>(aiGeneratedQuestions || []);
  const [showCategoryPicker, setShowCategoryPicker] = useState(false);
  const [showQuestionTypePicker, setShowQuestionTypePicker] = useState(false);
  const [editingQuestionIndex, setEditingQuestionIndex] = useState<number | null>(null);
  const [showPublishModal, setShowPublishModal] = useState(false);
  const [publishedSurveyId, setPublishedSurveyId] = useState<string | null>(null);
  // TODO: Implement Firebase network status
  const [isOnline] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [loadingMessage, setLoadingMessage] = useState('');

  // Floating button position
  const screenWidth = Dimensions.get('window').width;
  const screenHeight = Dimensions.get('window').height;
  const pan = useRef(new Animated.ValueXY({ x: screenWidth - 90, y: screenHeight - 180 })).current;

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderGrant: () => {
        pan.setOffset({
          x: (pan.x as any)._value,
          y: (pan.y as any)._value,
        });
      },
      onPanResponderMove: Animated.event([null, { dx: pan.x, dy: pan.y }], {
        useNativeDriver: false,
      }),
      onPanResponderRelease: () => {
        pan.flattenOffset();
      },
    })
  ).current;

  useEffect(() => {
    // Only load survey if we have a valid surveyId (editing existing survey)
    if (surveyId && routeSurveyId) {
      loadSurvey();
    }
    
    // Handle AI-generated survey data
    if (isFromAI && aiGeneratedSurvey && aiGeneratedQuestions) {
      console.log('🤖 Loading AI-generated survey data:', aiGeneratedSurvey);
      console.log('🤖 Loading AI-generated questions:', aiGeneratedQuestions);
      
      // Set the survey ID for the AI-generated survey
      setSurveyId(aiGeneratedSurvey.id);
    }
  }, [surveyId, isFromAI, aiGeneratedSurvey, aiGeneratedQuestions]);

  // TODO: Implement Firebase network status monitoring
  useEffect(() => {
    console.log('🚀 Ready for Firebase network status integration');
  }, []);

  const loadSurvey = async () => {
    if (!surveyId) return;
    
    try {
      console.log('🚀 Ready for Firebase Firestore survey loading');
      console.log('📝 Survey ID for loading:', surveyId);
      
      // TODO: Implement Firebase Firestore survey loading
      // const survey = await firestore.collection('surveys').doc(surveyId).get();
      // if (survey.exists) {
      //   const surveyData = survey.data();
      //   setTitle(surveyData.title);
      //   setDescription(surveyData.description);
      //   setCategory(surveyData.category);
      //   setTargetGroup(surveyData.targetGroup || '');
      //   
      //   // Load questions
      //   const questionsSnapshot = await firestore.collection('questions')
      //     .where('surveyId', '==', surveyId)
      //     .get();
      //   const questionsData = questionsSnapshot.docs.map(doc => doc.data());
      //   setQuestions(questionsData);
      //   console.log('Survey loaded successfully:', surveyId);
      // }
    } catch (error) {
      console.error('Error loading survey:', error);
      // Only show error if we're actually trying to edit an existing survey
      if (routeSurveyId) {
        Alert.alert('Error', 'Failed to load survey');
      }
    }
  };

  const handleAddQuestion = (type: QuestionType) => {
    const newQuestion: Question = {
      id: generateId(),
      surveyId: surveyId || generateId(),
      questionText: '',
      questionType: type,
      options: type === 'multipleChoice' || type === 'checkbox' || type === 'dropdown'
        ? [{ id: generateId(), text: '', order: 0 }]
        : undefined,
      isRequired: false,
      order: questions.length,
      isApproved: false, // New field for approval status
    };

    // Add the new question to the array
    setQuestions([...questions, newQuestion]);
    
    // Close the modal
    setShowQuestionTypePicker(false);
    
    console.log(`Added new ${type} question. Total questions: ${questions.length + 1}`);
  };

  const handleUpdateQuestion = (index: number, updates: Partial<Question>) => {
    const updated = [...questions];
    updated[index] = { ...updated[index], ...updates };
    setQuestions(updated);
  };

  const handleDeleteQuestion = (index: number) => {
    Alert.alert('Delete Question', 'Are you sure you want to delete this question?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => {
          const updated = questions.filter((_, i) => i !== index);
          setQuestions(updated);
        },
      },
    ]);
  };

  const handleApproveQuestion = (index: number) => {
    handleUpdateQuestion(index, { isApproved: true });
  };

  const handleRejectQuestion = (index: number) => {
    handleUpdateQuestion(index, { isApproved: false });
  };

  const handleSaveDraft = async (showAlert: boolean = true) => {
    console.log('🚀 Starting save draft process...');
    
    if (!title.trim()) {
      console.log('❌ No title provided');
      if (showAlert) {
        Alert.alert('Error', 'Please enter a survey title');
      }
      return;
    }

    // Check if user is authenticated
    if (!user?.id) {
      console.log('❌ No user authenticated');
      if (showAlert) {
        Alert.alert('Error', 'Please log in to save surveys');
      }
      return;
    }

    setIsLoading(true);
    setLoadingMessage('Saving draft...');

    try {
      const id = surveyId || generateId();
      console.log('🆔 Survey ID:', id);
      
      // Store the survey ID in state if it's a new survey
      if (!surveyId) {
        setSurveyId(id);
        console.log('✅ Survey ID set in state');
      }
      
      const survey: Survey = {
        id,
        title,
        description,
        category,
        status: 'draft',
        createdBy: user.id,
        createdAt: new Date().toISOString(),
        targetGroup: targetGroup || undefined,
        syncStatus: 'pending',
      };

      console.log('💾 Survey object created:', {
        id: survey.id,
        title: survey.title,
        createdBy: survey.createdBy,
        status: survey.status
      });
      
      // Save to Firebase Firestore
      console.log('🔥 Firebase: Saving survey to Firestore...');
      await FirebaseFirestoreService.saveSurvey(survey);
      
      // Save questions to Firebase Firestore
      console.log('🔥 Firebase: Saving questions to Firestore...');
      for (const question of questions) {
        await FirebaseFirestoreService.saveQuestion({
          ...question,
          surveyId: id
        });
      }

      // Emit real-time events for dashboard and survey list updates
      console.log('📡 Emitting survey created event...');
      EventService.emitSurveyCreated(survey);
      EventService.emitDashboardRefresh();
      
      console.log('✅ Survey saved as draft successfully!');

      if (showAlert) {
        Alert.alert('Success', 'Survey saved as draft to Firebase!', [
          { text: 'OK', onPress: () => {
            if (navigation.canGoBack()) {
              navigation.goBack();
            } else {
              navigation.navigate('Main');
            }
          }},
        ]);
      }
      
      console.log(`🎉 Survey saved as draft successfully:`, id);
      return id; // Return the survey ID for preview
    } catch (error) {
      console.error('❌ Error saving survey:', error);
      
      if (showAlert) {
        Alert.alert('Error', `Failed to save survey: ${error instanceof Error ? error.message : 'Unknown error'}`);
      }
      throw error; // Re-throw to handle in calling function
    } finally {
      console.log('🏁 Save draft process completed');
      setIsLoading(false);
    }
  };

  const handlePublish = async () => {
    if (!title.trim()) {
      Alert.alert('Error', 'Please enter a survey title');
      return;
    }

    if (questions.length === 0) {
      Alert.alert('Error', 'Please add at least one question');
      return;
    }

    // Validate questions
    for (const question of questions) {
      if (!question.questionText.trim()) {
        Alert.alert('Error', 'All questions must have text');
        return;
      }
    }

    setIsLoading(true);
    setLoadingMessage('Publishing survey...');

    try {
      const id = surveyId || generateId();
      
      // Store the survey ID in state if it's a new survey
      if (!surveyId) {
        setSurveyId(id);
      }
      
      const survey: Survey = {
        id,
        title,
        description,
        category,
        status: 'published',
        createdBy: user?.id || '',
        createdAt: new Date().toISOString(),
        targetGroup: targetGroup || undefined,
        syncStatus: 'pending',
      };

      console.log('💾 Publishing survey:', id, 'Title:', survey.title);
      console.log('👤 Created by user:', user?.id, 'Email:', user?.email);
      
      // Save to Firebase Firestore
      console.log('🔥 Firebase: Publishing survey to Firestore...');
      await FirebaseFirestoreService.saveSurvey(survey);
      
      // Save questions to Firebase Firestore
      console.log('🔥 Firebase: Saving questions to Firestore...');
      for (const question of questions) {
        await FirebaseFirestoreService.saveQuestion({
          ...question,
          surveyId: id
        });
      }

      // Emit real-time events for dashboard and survey list updates
      console.log('📡 Emitting survey published event...');
      EventService.emitSurveyPublished(survey);
      EventService.emitDashboardRefresh();

      // Show publish modal with sharing options
      setPublishedSurveyId(id);
      setShowPublishModal(true);
      
      console.log(`🎉 Survey published successfully:`, id);
    } catch (error) {
      console.error('❌ Error publishing survey:', error);
      Alert.alert('Error', `Failed to publish survey: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      console.log('🏁 Publish process completed');
      setIsLoading(false);
    }
  };

  const renderQuestion = (question: Question, index: number) => (
    <View key={question.id} style={[styles.questionCard, question.isApproved && styles.approvedQuestion]}>
      <View style={styles.questionHeader}>
        <Text style={styles.questionNumber}>Question {index + 1}</Text>
        <View style={styles.questionActions}>
          <TouchableOpacity
            style={[styles.approveButton, question.isApproved && styles.approvedButtonActive]}
            onPress={() => handleApproveQuestion(index)}
          >
            <View style={styles.approveButtonTextContainer}>
              <FontAwesomeIcon icon={faCheck as any} size={12} color="#34C759" />
              <Text style={[styles.approveButtonText, question.isApproved && styles.approvedButtonTextActive]}>Approve</Text>
            </View>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.rejectButton, !question.isApproved && question.isApproved !== undefined && styles.rejectedButtonActive]}
            onPress={() => handleRejectQuestion(index)}
          >
            <View style={styles.rejectButtonTextContainer}>
              <FontAwesomeIcon icon={faTimes as any} size={12} color="#FF3B30" />
              <Text style={[styles.rejectButtonText, !question.isApproved && question.isApproved !== undefined && styles.rejectedButtonTextActive]}>Reject</Text>
            </View>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => handleDeleteQuestion(index)}>
            <Text style={styles.deleteButton}>🗑️</Text>
          </TouchableOpacity>
        </View>
      </View>

      <TextInput
        style={styles.input}
        placeholder="Enter question text"
        value={question.questionText}
        onChangeText={(text) => handleUpdateQuestion(index, { questionText: text })}
        multiline
      />

      <View style={styles.questionMeta}>
        <View style={styles.questionTypeContainer}>
          <FontAwesomeIcon 
            icon={QUESTION_TYPES.find((t) => t.value === question.questionType)?.icon || faEdit} 
            size={16} 
            color="#FF9D00" 
          />
          <Text style={styles.questionType}>
            {' '}{QUESTION_TYPES.find((t) => t.value === question.questionType)?.label}
          </Text>
        </View>
        <View style={styles.requiredToggle}>
          <Text style={styles.requiredLabel}>Required</Text>
          <Switch
            value={question.isRequired}
            onValueChange={(value) => handleUpdateQuestion(index, { isRequired: value })}
            trackColor={{ false: '#C6C6C8', true: '#FF9D00' }}
            thumbColor={question.isRequired ? '#FFFFFF' : '#FFFFFF'}
          />
        </View>
      </View>

      {(question.questionType === 'multipleChoice' ||
        question.questionType === 'checkbox' ||
        question.questionType === 'dropdown') && (
        <View style={styles.optionsContainer}>
          {question.options?.map((option, optIndex) => (
            <TextInput
              key={option.id}
              style={styles.optionInput}
              placeholder={`Option ${optIndex + 1}`}
              value={option.text}
              onChangeText={(text) => {
                const updatedOptions = [...(question.options || [])];
                updatedOptions[optIndex] = { ...option, text };
                handleUpdateQuestion(index, { options: updatedOptions });
              }}
            />
          ))}
          <TouchableOpacity
            style={styles.addOptionButton}
            onPress={() => {
              const newOption = {
                id: generateId(),
                text: '',
                order: (question.options?.length || 0),
              };
              handleUpdateQuestion(index, {
                options: [...(question.options || []), newOption],
              });
            }}
          >
            <Text style={styles.addOptionText}>+ Add Option</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );

  return (
    <View style={styles.container}>
      <LoadingPopup 
        visible={isLoading} 
        message={loadingMessage}
      />
      {/* Custom Header with Preview and Save */}
      <View style={styles.customHeader}>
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
          <Text style={styles.backArrow}>←</Text>
        </TouchableOpacity>
        <View style={styles.headerTitleContainer}>
          <Text style={styles.headerTitle}>Create Survey</Text>
          {!isOnline && (
            <View style={styles.offlineIndicator}>
              <Text style={styles.offlineText}>📡 Offline</Text>
            </View>
          )}
        </View>
        <View style={styles.headerActions}>
          <TouchableOpacity
            style={styles.headerButton}
            onPress={async () => {
              // Quick save and preview (silent save)
              const id = await handleSaveDraft(false);
              if (id) {
                (navigation as any).navigate('PreviewSurvey', { surveyId: id });
              }
            }}
          >
            <Text style={styles.headerButtonText}>Preview</Text>
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView style={styles.scrollView}>
        {/* AI Generated Banner */}
        {isFromAI && (
          <View style={styles.aiBanner}>
            <FontAwesomeIcon icon={faCheck} size={16} color="#34C759" />
            <Text style={styles.aiBannerText}>
              🤖 AI-Generated Survey - Ready for editing and customization
            </Text>
          </View>
        )}

        {/* Basic Info */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Basic Information</Text>

          <Text style={styles.label}>Survey Title *</Text>
          <TextInput
            style={styles.input}
            placeholder="Enter survey title"
            value={title}
            onChangeText={setTitle}
          />

          <Text style={styles.label}>Description</Text>
          <TextInput
            style={[styles.input, styles.textArea]}
            placeholder="Enter survey description"
            value={description}
            onChangeText={setDescription}
            multiline
            numberOfLines={3}
          />

          <Text style={styles.label}>Category *</Text>
          <TouchableOpacity
            style={styles.picker}
            onPress={() => setShowCategoryPicker(!showCategoryPicker)}
          >
            <Text>{category}</Text>
            <Text>▼</Text>
          </TouchableOpacity>

          {showCategoryPicker && (
            <View style={styles.pickerOptions}>
              {SURVEY_CATEGORIES.map((cat) => (
                <TouchableOpacity
                  key={cat}
                  style={styles.pickerOption}
                  onPress={() => {
                    setCategory(cat);
                    setShowCategoryPicker(false);
                  }}
                >
                  <Text>{cat}</Text>
                </TouchableOpacity>
              ))}
            </View>
          )}

          <Text style={styles.label}>Target Group</Text>
          <TextInput
            style={styles.input}
            placeholder="e.g., Community members"
            value={targetGroup}
            onChangeText={setTargetGroup}
          />
        </View>

        {/* Questions */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Questions</Text>
          {questions.length === 0 ? (
            <View style={styles.emptyQuestions}>
              <FontAwesomeIcon icon={faEdit} size={32} color="#8E8E93" />
              <Text style={styles.emptyQuestionsText}>
                No questions yet. Tap the + button to add your first question.
              </Text>
            </View>
          ) : (
            questions.map((question, index) => renderQuestion(question, index))
          )}
        </View>
      </ScrollView>

      {/* Floating Add Question Button */}
      <Animated.View
        style={[
          styles.floatingAddButton,
          {
            transform: [{ translateX: pan.x }, { translateY: pan.y }],
          },
        ]}
        {...panResponder.panHandlers}
      >
        <TouchableOpacity
          style={styles.fabTouchable}
          onPress={() => setShowQuestionTypePicker(true)}
          activeOpacity={0.8}
        >
          <FontAwesomeIcon icon={faPlus} size={20} color="#FFFFFF" />
        </TouchableOpacity>
      </Animated.View>

      {/* Action Buttons */}
      <View style={styles.footer}>
        <TouchableOpacity style={styles.draftButton} onPress={() => handleSaveDraft(true)}>
          <Text style={styles.draftButtonText}>💾 Save Draft</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.publishButton} onPress={handlePublish}>
          <Text style={styles.publishButtonText}>📤 Publish</Text>
        </TouchableOpacity>
      </View>

      {/* Question Type Picker Modal */}
      <Modal
        visible={showQuestionTypePicker}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setShowQuestionTypePicker(false)}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setShowQuestionTypePicker(false)}
        >
          <View style={styles.modalContent} onStartShouldSetResponder={() => true}>
            <Text style={styles.modalTitle}>Select Question Type</Text>
            <ScrollView style={styles.modalScroll}>
              {QUESTION_TYPES.map((type) => (
                <TouchableOpacity
                  key={type.value}
                  style={styles.questionTypeOption}
                  onPress={() => handleAddQuestion(type.value as QuestionType)}
                >
                  <FontAwesomeIcon icon={type.icon} size={20} color="#FF9D00" />
                  <Text style={styles.questionTypeLabel}>
                    {' '}{type.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
            <TouchableOpacity
              style={styles.modalCancelButton}
              onPress={() => setShowQuestionTypePicker(false)}
            >
              <Text style={styles.modalCancelButtonText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </Modal>

      {/* Publish Success Modal */}
      <Modal
        visible={showPublishModal}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setShowPublishModal(false)}
      >
        <View style={styles.publishModalOverlay}>
          <View style={styles.publishModalContent}>
            <View style={styles.publishModalHeader}>
              <Text style={styles.publishModalTitle}>🎉 Survey Published!</Text>
              <Text style={styles.publishModalSubtitle}>
                {isOnline 
                  ? 'Your survey is now live and ready to collect responses'
                  : 'Your survey is published locally and will sync when online'
                }
              </Text>
              {!isOnline && (
                <View style={styles.offlineNotice}>
                  <Text style={styles.offlineNoticeText}>
                    📡 Survey will sync automatically when internet connection is restored
                  </Text>
                </View>
              )}
            </View>

            <View style={styles.shareSection}>
              <Text style={styles.shareSectionTitle}>Share Your Survey</Text>
              
              {/* Copy Link */}
              <TouchableOpacity
                style={styles.shareButton}
                onPress={() => {
                  const surveyLink = `https://forumgo.app/survey/${publishedSurveyId}`;
                  // In a real app, you'd copy to clipboard
                  Alert.alert('Link Copied', `Survey link: ${surveyLink}`);
                }}
              >
                <FontAwesomeIcon icon={faList} size={16} color="#FF9D00" />
                <Text style={styles.shareButtonText}>Copy Live Link</Text>
              </TouchableOpacity>

              {/* WhatsApp */}
              <TouchableOpacity
                style={styles.shareButton}
                onPress={() => {
                  const message = `Check out this survey: ${title}\nhttps://forumgo.app/survey/${publishedSurveyId}`;
                  Alert.alert('WhatsApp Share', `Would share: ${message}`);
                }}
              >
                <FontAwesomeIcon icon={faComment} size={16} color="#FF9D00" />
                <Text style={styles.shareButtonText}>Share via WhatsApp</Text>
              </TouchableOpacity>

              {/* Messenger */}
              <TouchableOpacity
                style={styles.shareButton}
                onPress={() => {
                  const message = `Check out this survey: ${title}\nhttps://forumgo.app/survey/${publishedSurveyId}`;
                  Alert.alert('Messenger Share', `Would share: ${message}`);
                }}
              >
                <FontAwesomeIcon icon={faAt} size={16} color="#FF9D00" />
                <Text style={styles.shareButtonText}>Share via Messenger</Text>
              </TouchableOpacity>

              {/* Email */}
              <TouchableOpacity
                style={styles.shareButton}
                onPress={() => {
                  const subject = `Survey: ${title}`;
                  const body = `Please take a moment to complete this survey:\n\n${description}\n\nSurvey Link: https://forumgo.app/survey/${publishedSurveyId}`;
                  Alert.alert('Email Share', `Subject: ${subject}\n\nBody: ${body}`);
                }}
              >
                <FontAwesomeIcon icon={faEnvelope} size={16} color="#FF9D00" />
                <Text style={styles.shareButtonText}>Share via Email</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.publishModalActions}>
              <TouchableOpacity
                style={styles.publishModalButton}
                onPress={() => {
                  setShowPublishModal(false);
                  if (navigation.canGoBack()) {
                    navigation.goBack();
                  } else {
                    navigation.navigate('Main');
                  }
                }}
              >
                <Text style={styles.publishModalButtonText}>Done</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F2F2F7',
  },
  customHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 16,
    paddingVertical: 12,
    paddingTop: 48,
    borderBottomWidth: 1,
    borderBottomColor: '#C6C6C8',
  },
  backButton: {
    padding: 4,
    marginRight: 8,
  },
  backArrow: {
    fontSize: 24,
    color: '#000000',
    fontWeight: 'bold',
  },
  headerTitleContainer: {
    flex: 1,
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#000000',
  },
  offlineIndicator: {
    backgroundColor: '#FF9500',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
    marginTop: 2,
  },
  offlineText: {
    fontSize: 10,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  headerActions: {
    flexDirection: 'row',
    gap: 8,
  },
  headerButton: {
    backgroundColor: '#FF9D00',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 5,
  },
  headerButtonText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '600',
  },
  scrollView: {
    flex: 1,
  },
  section: {
    padding: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#000000',
    marginBottom: 16,
  },
  emptyQuestions: {
    backgroundColor: '#F2F2F7',
    padding: 32,
    borderRadius: 12,
    alignItems: 'center',
    marginVertical: 8,
  },
  emptyQuestionsIcon: {
    fontSize: 48,
    marginBottom: 12,
  },
  emptyQuestionsText: {
    fontSize: 16,
    color: '#8E8E93',
    textAlign: 'center',
    lineHeight: 22,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#000000',
    marginBottom: 8,
    marginTop: 12,
  },
  input: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#C6C6C8',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
  },
  textArea: {
    minHeight: 80,
    textAlignVertical: 'top',
  },
  picker: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#C6C6C8',
    borderRadius: 8,
    padding: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  pickerOptions: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#C6C6C8',
    borderRadius: 8,
    marginTop: 4,
  },
  pickerOption: {
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F2F2F7',
  },
  questionCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  approvedQuestion: {
    borderColor: '#34C759',
    backgroundColor: '#F0F9F0',
  },
  questionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  questionNumber: {
    fontSize: 16,
    fontWeight: '600',
    color: '#007AFF',
  },
  questionActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  approveButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
    backgroundColor: '#F0F0F0',
    borderWidth: 1,
    borderColor: '#C6C6C8',
  },
  approvedButtonActive: {
    backgroundColor: '#34C759',
    borderColor: '#34C759',
  },
  approveButtonTextContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  approveButtonText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#8E8E93',
    marginLeft: 4,
  },
  approvedButtonTextActive: {
    color: '#FFFFFF',
  },
  rejectButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
    backgroundColor: '#F0F0F0',
    borderWidth: 1,
    borderColor: '#C6C6C8',
  },
  rejectedButtonActive: {
    backgroundColor: '#FF3B30',
    borderColor: '#FF3B30',
  },
  rejectButtonTextContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  rejectButtonText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#8E8E93',
    marginLeft: 4,
  },
  rejectedButtonTextActive: {
    color: '#FFFFFF',
  },
  deleteButton: {
    fontSize: 20,
    marginLeft: 8,
  },
  questionMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 12,
  },
  questionTypeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  questionType: {
    fontSize: 14,
    color: '#8E8E93',
  },
  requiredToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  requiredLabel: {
    fontSize: 14,
    color: '#000000',
    fontWeight: '500',
  },
  optionsContainer: {
    marginTop: 12,
  },
  optionInput: {
    backgroundColor: '#F2F2F7',
    borderRadius: 6,
    padding: 10,
    marginBottom: 8,
    fontSize: 14,
  },
  addOptionButton: {
    padding: 10,
    alignItems: 'center',
  },
  addOptionText: {
    color: '#007AFF',
    fontSize: 14,
  },
  floatingAddButton: {
    position: 'absolute',
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#FF9D00',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
  },
  fabTouchable: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 30,
  },
  floatingAddIcon: {
    fontSize: 28,
    color: '#FFFFFF',
  },
  questionTypeOption: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F2F2F7',
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    marginBottom: 8,
  },
  questionTypeIcon: {
    fontSize: 28,
    marginRight: 16,
  },
  questionTypeLabel: {
    fontSize: 18,
    color: '#000000',
    fontWeight: '500',
  },
  footer: {
    flexDirection: 'row',
    padding: 12,
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#C6C6C8',
    gap: 10,
    justifyContent: 'space-between',
  },
  draftButton: {
    minWidth: 140,
    backgroundColor: 'transparent',
    borderRadius: 6,
    paddingVertical: 12,
    paddingHorizontal: 16,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#8E8E93',
  },
  draftButtonText: {
    color: '#8E8E93',
    fontSize: 14,
    fontWeight: '600',
  },
  publishButton: {
    flex: 1,
    backgroundColor: '#000000',
    borderRadius: 6,
    padding: 12,
    alignItems: 'center',
  },
  publishButtonText: {
    color: '#FF9D00',
    fontSize: 14,
    fontWeight: '600',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalContent: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    width: '100%',
    maxHeight: '80%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#000000',
    marginBottom: 16,
    textAlign: 'center',
  },
  modalScroll: {
    maxHeight: 400,
  },
  modalCancelButton: {
    marginTop: 16,
    padding: 14,
    backgroundColor: '#000000',
    borderRadius: 8,
    alignItems: 'center',
  },
  modalCancelButtonText: {
    color: '#FF9D00',
    fontSize: 16,
    fontWeight: '600',
  },
  publishModalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  publishModalContent: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 24,
    width: '100%',
    maxHeight: '80%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 10,
  },
  publishModalHeader: {
    alignItems: 'center',
    marginBottom: 24,
  },
  publishModalTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#000000',
    marginBottom: 8,
  },
  publishModalSubtitle: {
    fontSize: 16,
    color: '#8E8E93',
    textAlign: 'center',
    lineHeight: 22,
  },
  offlineNotice: {
    backgroundColor: '#FFF3CD',
    padding: 12,
    borderRadius: 8,
    marginTop: 12,
    borderWidth: 1,
    borderColor: '#FFEAA7',
  },
  offlineNoticeText: {
    fontSize: 14,
    color: '#856404',
    textAlign: 'center',
    fontWeight: '500',
  },
  shareSection: {
    marginBottom: 24,
  },
  shareSectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#000000',
    marginBottom: 16,
  },
  shareButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F2F2F7',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
  },
  shareButtonIcon: {
    fontSize: 24,
    marginRight: 12,
  },
  shareButtonText: {
    fontSize: 16,
    fontWeight: '500',
    color: '#000000',
  },
  publishModalActions: {
    alignItems: 'center',
  },
  publishModalButton: {
    backgroundColor: '#FF9D00',
    paddingHorizontal: 32,
    paddingVertical: 14,
    borderRadius: 8,
  },
  publishModalButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  // AI Banner Styles
  aiBanner: {
    backgroundColor: '#E8F5E8',
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    margin: 16,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#34C759',
  },
  aiBannerText: {
    fontSize: 14,
    color: '#2D5016',
    fontWeight: '500',
    marginLeft: 8,
    flex: 1,
  },
});

export default CreateSurveyScreen;



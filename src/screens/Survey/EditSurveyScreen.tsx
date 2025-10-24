// Edit Survey Screen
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
  Share,
  Clipboard,
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { Survey, Question, QuestionType } from '../../types';
import { useAuth } from '../../contexts/AuthContext';
import FirebaseFirestoreService from '../../services/firebaseFirestore';
import EventService from '../../services/eventService';
import { generateId } from '../../utils/helpers';
import { SURVEY_CATEGORIES, QUESTION_TYPES } from '../../constants';
import { FontAwesomeIcon } from '@fortawesome/react-native-fontawesome';
import { faSync, faTimes, faExclamationTriangle, faCheck, faComments, faEnvelope, faShare } from '@fortawesome/free-solid-svg-icons';
// import { faWhatsapp, faFacebookMessenger, faEnvelope } from '@fortawesome/free-brands-svg-icons';

const EditSurveyScreen: React.FC = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const { user } = useAuth();
  const surveyId = (route.params as any)?.surveyId;

  const [survey, setSurvey] = useState<Survey | null>(null);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState(SURVEY_CATEGORIES[0]);
  const [targetGroup, setTargetGroup] = useState('');
  const [questions, setQuestions] = useState<Question[]>([]);
  const [showCategoryPicker, setShowCategoryPicker] = useState(false);
  const [showQuestionTypePicker, setShowQuestionTypePicker] = useState(false);
  const [editingQuestionIndex, setEditingQuestionIndex] = useState<number | null>(null);
  const [showPublishModal, setShowPublishModal] = useState(false);
  const [publishedSurveyId, setPublishedSurveyId] = useState<string | null>(null);
  const [surveyLink, setSurveyLink] = useState<string>('');
  const [isOnline, setIsOnline] = useState(true);
  const [isAutoSaving, setIsAutoSaving] = useState(false);
  const [lastSaved, setLastSaved] = useState<Date | null>(null);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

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
    if (surveyId) {
      console.log('🔄 EditSurveyScreen: Starting to load survey:', surveyId);
      loadSurvey();
    }
  }, [surveyId]);

  useEffect(() => {
    const checkNetworkStatus = async () => {
      const online = await NetworkService.isOnline();
      setIsOnline(online);
    };
    checkNetworkStatus();
  }, []);

  // Auto-save functionality
  useEffect(() => {
    if (!hasUnsavedChanges || !survey) return;

    const autoSaveTimer = setTimeout(async () => {
      await autoSaveSurvey();
    }, 2000); // Auto-save after 2 seconds of inactivity

    return () => clearTimeout(autoSaveTimer);
  }, [title, description, category, targetGroup, questions, hasUnsavedChanges]);

  // Track changes
  useEffect(() => {
    if (survey) {
      const hasChanges = 
        title !== survey.title ||
        description !== (survey.description || '') ||
        category !== survey.category ||
        targetGroup !== (survey.targetGroup || '') ||
        questions.length !== (survey.questions?.length || 0);
      
      setHasUnsavedChanges(hasChanges);
    }
  }, [title, description, category, targetGroup, questions, survey]);

  const loadSurvey = async () => {
    try {
      setIsLoading(true);
      setLoadError(null);
      console.log('🔄 Loading survey with ID:', surveyId);
      
      // Add timeout for Firebase operations
      const loadPromise = Promise.race([
        loadSurveyData(),
        new Promise((_, reject) => 
          setTimeout(() => reject(new Error('Loading timeout - please try again')), 15000)
        )
      ]);
      
      await loadPromise;
    } catch (error) {
      console.error('❌ Error loading survey:', error);
      setLoadError(error instanceof Error ? error.message : 'Failed to load survey');
      setIsLoading(false);
    }
  };

  const loadSurveyData = async () => {
    try {
      // Load survey from Firebase
      console.log('🔥 Firebase: Loading survey for editing...', surveyId);
      const surveyData = await FirebaseFirestoreService.getSurvey(surveyId);
      if (!surveyData) {
        throw new Error('Survey not found');
      }
      
      console.log('✅ Survey loaded:', surveyData.title);
      setSurvey(surveyData);
      setTitle(surveyData.title);
      setDescription(surveyData.description || '');
      setCategory(surveyData.category);
      setTargetGroup(surveyData.targetGroup || '');
      
      console.log('🔄 Loading questions...');
      const questionsData = await FirebaseFirestoreService.getQuestionsBySurvey(surveyId);
      console.log(`✅ Loaded ${questionsData.length} questions`);
      setQuestions(questionsData);
      setLastSaved(new Date());
      setIsLoading(false);
    } catch (error) {
      console.error('❌ Error in loadSurveyData:', error);
      
      // Provide more specific error messages
      if (error instanceof Error) {
        if (error.message.includes('timeout')) {
          throw new Error('Connection timeout - please check your internet connection');
        } else if (error.message.includes('network')) {
          throw new Error('Network error - please check your internet connection');
        } else if (error.message.includes('permission')) {
          throw new Error('Permission denied - you may not have access to this survey');
        } else if (error.message.includes('not found')) {
          throw new Error('Survey not found - it may have been deleted');
        }
      }
      
      throw error;
    }
  };

  const handleRetry = async () => {
    console.log('🔄 Retrying survey load...');
    setLoadError(null);
    await loadSurvey();
  };

  const autoSaveSurvey = async () => {
    if (!survey || !title.trim()) return;

    try {
      setIsAutoSaving(true);
      
      const updatedSurvey: Survey = {
        ...survey,
        title: title.trim(),
        description: description.trim(),
        category,
        targetGroup: targetGroup.trim(),
        lastSyncDate: new Date().toISOString(),
      };

      // Save survey to Firebase
      console.log('🔥 Firebase: Auto-saving survey...');
      await FirebaseFirestoreService.saveSurvey(updatedSurvey);
      
      // Save all questions to Firebase
      for (const question of questions) {
        await FirebaseFirestoreService.saveQuestion(question);
      }
      
      setLastSaved(new Date());
      setHasUnsavedChanges(false);
      console.log('✅ Survey auto-saved successfully');
    } catch (error) {
      console.error('❌ Auto-save failed:', error);
    } finally {
      setIsAutoSaving(false);
    }
  };

  const handleSaveDraft = async () => {
    if (!title.trim()) {
      Alert.alert('Error', 'Please enter a survey title');
      return;
    }

    try {
      const updatedSurvey: Survey = {
        ...survey!,
        title: title.trim(),
        description: description.trim(),
        category,
        targetGroup: targetGroup.trim(),
        status: 'draft',
        lastSyncDate: new Date().toISOString(),
      };

      // Save survey to Firebase
      console.log('🔥 Firebase: Saving survey as draft...');
      await FirebaseFirestoreService.saveSurvey(updatedSurvey);
      
      // Save questions to Firebase
      for (const question of questions) {
        await FirebaseFirestoreService.saveQuestion(question);
      }
      
      // Emit real-time events for dashboard updates
      console.log('📡 Emitting survey updated event...');
      EventService.emitSurveyUpdated(updatedSurvey);
      EventService.emitDashboardRefresh();

      Alert.alert('Success', 'Survey saved as draft', [
        { text: 'OK', onPress: () => {
          if (navigation.canGoBack()) {
            navigation.goBack();
          } else {
            navigation.navigate('Main');
          }
        }},
      ]);
    } catch (error) {
      console.error('Error saving survey:', error);
      Alert.alert('Error', 'Failed to save survey');
    }
  };

  const generateSurveyLink = (surveyId: string): string => {
    // Generate a public survey link
    // In a real app, this would be your domain + survey ID
    const baseUrl = 'https://forumgo.app/survey'; // Replace with your actual domain
    return `${baseUrl}/${surveyId}`;
  };

  const handleShareWhatsApp = async () => {
    try {
      if (!surveyLink) {
        Alert.alert('Error', 'No survey link available');
        return;
      }

      const shareMessage = `📋 Take my survey: "${title}"\n\n${surveyLink}\n\n#Survey #ForumGo`;
      
      console.log('📱 Sharing to WhatsApp:', shareMessage);
      
      await Share.share({
        message: shareMessage,
        title: `Survey: ${title}`,
        url: surveyLink,
        social: Share.Social.WHATSAPP,
      });
      
      console.log('✅ WhatsApp sharing initiated successfully');
    } catch (error) {
      console.error('❌ Error sharing to WhatsApp:', error);
      Alert.alert('Error', 'Failed to share to WhatsApp. Please try again.');
    }
  };

  const handleShareMessenger = async () => {
    try {
      if (!surveyLink) {
        Alert.alert('Error', 'No survey link available');
        return;
      }

      const shareMessage = `📋 Take my survey: "${title}"\n\n${surveyLink}\n\n#Survey #ForumGo`;
      
      console.log('💬 Sharing to Messenger:', shareMessage);
      
      await Share.share({
        message: shareMessage,
        title: `Survey: ${title}`,
        url: surveyLink,
        social: Share.Social.FACEBOOK,
      });
      
      console.log('✅ Messenger sharing initiated successfully');
    } catch (error) {
      console.error('❌ Error sharing to Messenger:', error);
      Alert.alert('Error', 'Failed to share to Messenger. Please try again.');
    }
  };

  const handleShareEmail = async () => {
    try {
      if (!surveyLink) {
        Alert.alert('Error', 'No survey link available');
        return;
      }

      const shareMessage = `📋 Take my survey: "${title}"\n\n${surveyLink}\n\n#Survey #ForumGo`;
      
      console.log('📧 Sharing via Email:', shareMessage);
      
      await Share.share({
        message: shareMessage,
        title: `Survey: ${title}`,
        url: surveyLink,
        social: Share.Social.EMAIL,
      });
      
      console.log('✅ Email sharing initiated successfully');
    } catch (error) {
      console.error('❌ Error sharing via Email:', error);
      Alert.alert('Error', 'Failed to share via Email. Please try again.');
    }
  };

  const handleCopyLink = async () => {
    try {
      if (!surveyLink) {
        Alert.alert('Error', 'No survey link available');
        return;
      }

      await Clipboard.setString(surveyLink);
      Alert.alert('Success', 'Survey link copied to clipboard!');
    } catch (error) {
      console.error('Error copying link:', error);
      Alert.alert('Error', 'Failed to copy link');
    }
  };

  const handlePublish = async () => {
    if (!title.trim()) {
      Alert.alert('Error', 'Please enter a survey title');
      return;
    }

    if (questions.length === 0) {
      Alert.alert('Error', 'Please add at least one question before publishing');
      return;
    }

    try {
      const updatedSurvey: Survey = {
        ...survey!,
        title: title.trim(),
        description: description.trim(),
        category,
        targetGroup: targetGroup.trim(),
        status: 'published',
        lastSyncDate: new Date().toISOString(),
      };

      // Save survey to Firebase
      console.log('🔥 Firebase: Publishing survey...', updatedSurvey.title);
      await FirebaseFirestoreService.saveSurvey(updatedSurvey);
      console.log('✅ Survey published successfully:', updatedSurvey.id);
      
      // Save questions to Firebase
      for (const question of questions) {
        await FirebaseFirestoreService.saveQuestion(question);
      }
      
      // Emit real-time events for dashboard updates
      console.log('📡 Emitting survey published event...');
      EventService.emit(EventService.SURVEY_PUBLISHED, updatedSurvey);
      EventService.emitSurveyUpdated(updatedSurvey);
      EventService.emitDashboardRefresh();
      console.log('📡 Real-time events emitted successfully');

      // Generate survey link
      const generatedLink = generateSurveyLink(updatedSurvey.id);
      setSurveyLink(generatedLink);
      setPublishedSurveyId(updatedSurvey.id);
      setShowPublishModal(true);
    } catch (error) {
      console.error('Error publishing survey:', error);
      Alert.alert('Error', 'Failed to publish survey');
    }
  };

  const addQuestion = (type: QuestionType) => {
    const newQuestion: Question = {
      id: generateId(),
      surveyId: surveyId!,
      questionText: '',
      questionType: type,
      options: type === 'multipleChoice' || type === 'checkbox' || type === 'dropdown' 
        ? [{ id: generateId(), text: '' }] 
        : undefined,
      isRequired: false,
      isApproved: false,
      order: questions.length,
      validation: undefined,
      conditionalLogic: undefined,
    };

    setQuestions([...questions, newQuestion]);
    setEditingQuestionIndex(questions.length);
    setShowQuestionTypePicker(false);
  };

  const updateQuestion = (index: number, updatedQuestion: Question) => {
    const newQuestions = [...questions];
    newQuestions[index] = updatedQuestion;
    setQuestions(newQuestions);
    setHasUnsavedChanges(true);
  };

  const deleteQuestion = (index: number) => {
    Alert.alert(
      'Delete Question',
      'Are you sure you want to delete this question?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            const newQuestions = questions.filter((_, i) => i !== index);
            // Reorder remaining questions
            newQuestions.forEach((q, i) => {
              q.order = i;
            });
            setQuestions(newQuestions);
            setEditingQuestionIndex(null);
          },
        },
      ]
    );
  };

  const moveQuestion = (fromIndex: number, toIndex: number) => {
    const newQuestions = [...questions];
    const [movedQuestion] = newQuestions.splice(fromIndex, 1);
    newQuestions.splice(toIndex, 0, movedQuestion);
    
    // Update order
    newQuestions.forEach((q, i) => {
      q.order = i;
    });
    
    setQuestions(newQuestions);
  };

  const saveQuestion = async (question: Question) => {
    try {
      await FirebaseFirestoreService.saveQuestion(question);
      console.log('Question saved successfully');
    } catch (error) {
      console.error('Error saving question:', error);
    }
  };

  const renderQuestionEditor = (question: Question, index: number) => {
    const isEditing = editingQuestionIndex === index;
    
    return (
      <View key={question.id} style={styles.questionCard}>
        <View style={styles.questionHeader}>
          <Text style={styles.questionNumber}>Q{index + 1}</Text>
          <View style={styles.questionActions}>
            <TouchableOpacity
              style={styles.actionButton}
              onPress={() => setEditingQuestionIndex(isEditing ? null : index)}
            >
              <Text style={styles.actionButtonText}>
                {isEditing ? 'Save' : 'Edit'}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.actionButton, styles.deleteButton]}
              onPress={() => deleteQuestion(index)}
            >
              <Text style={[styles.actionButtonText, styles.deleteButtonText]}>
                Delete
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {isEditing ? (
          <View style={styles.questionEditor}>
            <TextInput
              style={styles.questionTextInput}
              placeholder="Enter question text"
              value={question.questionText}
              onChangeText={(text) => {
                const updatedQuestion = { ...question, questionText: text };
                updateQuestion(index, updatedQuestion);
              }}
              multiline
              autoFocus={isEditing}
            />

            <View style={styles.questionSettings}>
              <View style={styles.settingRow}>
                <Text style={styles.settingLabel}>Required:</Text>
                <Switch
                  value={question.isRequired}
                  onValueChange={(value) => {
                    const updatedQuestion = { ...question, isRequired: value };
                    updateQuestion(index, updatedQuestion);
                  }}
                />
              </View>
            </View>

            {/* Question type specific options */}
            {(question.questionType === 'multipleChoice' || 
              question.questionType === 'checkbox' || 
              question.questionType === 'dropdown') && (
              <View style={styles.optionsContainer}>
                <Text style={styles.optionsLabel}>Options:</Text>
                {question.options?.map((option, optIndex) => (
                  <View key={option.id} style={styles.optionRow}>
                    <TextInput
                      style={styles.optionInput}
                      placeholder={`Option ${optIndex + 1}`}
                      value={option.text}
                      onChangeText={(text) => {
                        const newOptions = [...(question.options || [])];
                        newOptions[optIndex] = { ...option, text };
                        const updatedQuestion = { ...question, options: newOptions };
                        updateQuestion(index, updatedQuestion);
                      }}
                    />
                    <TouchableOpacity
                      style={styles.removeOption}
                      onPress={() => {
                        const newOptions = question.options?.filter((_, i) => i !== optIndex) || [];
                        const updatedQuestion = { ...question, options: newOptions };
                        updateQuestion(index, updatedQuestion);
                      }}
                    >
                      <Text style={styles.removeOptionText}>×</Text>
                    </TouchableOpacity>
                  </View>
                ))}
                <TouchableOpacity
                  style={styles.addOptionButton}
                  onPress={() => {
                    const newOptions = [
                      ...(question.options || []),
                      { id: generateId(), text: '' }
                    ];
                    const updatedQuestion = { ...question, options: newOptions };
                    updateQuestion(index, updatedQuestion);
                  }}
                >
                  <Text style={styles.addOptionText}>+ Add Option</Text>
                </TouchableOpacity>
              </View>
            )}

            <TouchableOpacity
              style={styles.saveQuestionButton}
              onPress={() => {
                saveQuestion(question);
                setEditingQuestionIndex(null);
              }}
            >
              <Text style={styles.saveQuestionButtonText}>Save Question</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View style={styles.questionPreview}>
            <Text style={styles.questionPreviewText}>{question.questionText || 'Untitled Question'}</Text>
            <Text style={styles.questionTypeText}>
              {QUESTION_TYPES.find(t => t.value === question.questionType)?.label}
              {question.isRequired && ' • Required'}
            </Text>
          </View>
        )}
      </View>
    );
  };

  if (isLoading) {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.title}>Edit Survey</Text>
        </View>
        <View style={styles.loadingContainer}>
          <View style={styles.loadingTextContainer}>
            <FontAwesomeIcon icon={faSync as any} size={16} color="#FF9D00" />
            <Text style={styles.loadingText}>Loading survey...</Text>
          </View>
          <Text style={styles.loadingSubtext}>Please wait while we load your survey data</Text>
        </View>
      </View>
    );
  }

  if (loadError) {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.title}>Edit Survey</Text>
        </View>
        <View style={styles.errorContainer}>
          <FontAwesomeIcon icon={faTimes} size={32} color="#FF3B30" />
          <Text style={styles.errorTitle}>Failed to Load Survey</Text>
          <Text style={styles.errorText}>{loadError}</Text>
          <TouchableOpacity 
            style={styles.retryButton}
            onPress={handleRetry}
          >
            <View style={styles.retryButtonTextContainer}>
              <FontAwesomeIcon icon={faSync as any} size={16} color="#FFFFFF" />
              <Text style={styles.retryButtonText}>Try Again</Text>
            </View>
          </TouchableOpacity>
          <TouchableOpacity 
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <Text style={styles.backButtonText}>← Go Back</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  if (!survey) {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.title}>Edit Survey</Text>
        </View>
        <View style={styles.errorContainer}>
          <FontAwesomeIcon icon={faExclamationTriangle} size={32} color="#FF9500" />
          <Text style={styles.errorTitle}>Survey Not Found</Text>
          <Text style={styles.errorText}>The survey you're trying to edit could not be found.</Text>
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
            <Text style={styles.backButtonText}>← Go Back</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView style={styles.scrollView}>
        <View style={styles.header}>
          <Text style={styles.title}>Edit Survey</Text>
          <View style={styles.headerStatus}>
            <View style={styles.networkStatus}>
              <Text style={[styles.networkText, { color: isOnline ? '#34C759' : '#FF3B30' }]}>
                {isOnline ? '🟢 Online' : '🔴 Offline'}
              </Text>
            </View>
            {isAutoSaving && (
              <Text style={styles.autoSaveText}>💾 Auto-saving...</Text>
            )}
            {lastSaved && !isAutoSaving && (
              <Text style={styles.lastSavedText}>
                ✅ Saved {lastSaved.toLocaleTimeString()}
              </Text>
            )}
            {hasUnsavedChanges && !isAutoSaving && (
              <Text style={styles.unsavedText}>
                <FontAwesomeIcon icon={faExclamationTriangle} size={12} color="#FF9500" /> Unsaved changes
              </Text>
            )}
          </View>
        </View>

        <View style={styles.form}>
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Survey Title *</Text>
            <TextInput
              style={styles.input}
              placeholder="Enter survey title"
              value={title}
              onChangeText={(text) => {
                setTitle(text);
                setHasUnsavedChanges(true);
              }}
            />
            <Text style={styles.characterCount}>
              {title.length}/100 characters
            </Text>
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Description</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              placeholder="Enter survey description"
              value={description}
              onChangeText={(text) => {
                setDescription(text);
                setHasUnsavedChanges(true);
              }}
              multiline
              numberOfLines={3}
            />
            <Text style={styles.characterCount}>
              {description.length}/500 characters
            </Text>
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Category</Text>
            <TouchableOpacity
              style={styles.pickerButton}
              onPress={() => setShowCategoryPicker(true)}
            >
              <Text style={styles.pickerButtonText}>{category}</Text>
              <Text style={styles.pickerArrow}>▼</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Target Group</Text>
            <TextInput
              style={styles.input}
              placeholder="e.g., Students, Employees, Customers"
              value={targetGroup}
              onChangeText={setTargetGroup}
            />
          </View>

          <View style={styles.questionsSection}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Questions ({questions.length})</Text>
              <TouchableOpacity
                style={styles.addQuestionButton}
                onPress={() => setShowQuestionTypePicker(true)}
              >
                <Text style={styles.addQuestionButtonText}>+ Add Question</Text>
              </TouchableOpacity>
            </View>

            {questions.map((question, index) => renderQuestionEditor(question, index))}

            {questions.length === 0 && (
              <View style={styles.emptyState}>
                <Text style={styles.emptyText}>No questions added yet</Text>
                <Text style={styles.emptySubtext}>Add your first question to get started</Text>
              </View>
            )}
          </View>
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <TouchableOpacity style={styles.draftButton} onPress={handleSaveDraft}>
          <Text style={styles.draftButtonText}>Save Draft</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.publishButton} onPress={handlePublish}>
          <Text style={styles.publishButtonText}>Publish</Text>
        </TouchableOpacity>
      </View>

      {/* Category Picker Modal */}
      <Modal
        visible={showCategoryPicker}
        transparent
        animationType="slide"
        onRequestClose={() => setShowCategoryPicker(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Select Category</Text>
            {SURVEY_CATEGORIES.map((cat) => (
              <TouchableOpacity
                key={cat}
                style={styles.modalOption}
                onPress={() => {
                  setCategory(cat);
                  setShowCategoryPicker(false);
                }}
              >
                <Text style={styles.modalOptionText}>{cat}</Text>
                {category === cat && <FontAwesomeIcon icon={faCheck} size={16} color="#34C759" />}
              </TouchableOpacity>
            ))}
            <TouchableOpacity
              style={styles.modalCancel}
              onPress={() => setShowCategoryPicker(false)}
            >
              <Text style={styles.modalCancelText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Question Type Picker Modal */}
      <Modal
        visible={showQuestionTypePicker}
        transparent
        animationType="slide"
        onRequestClose={() => setShowQuestionTypePicker(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Select Question Type</Text>
            {QUESTION_TYPES.map((type) => (
              <TouchableOpacity
                key={type.value}
                style={styles.modalOption}
                onPress={() => addQuestion(type.value)}
              >
                <View style={styles.modalOptionContainer}>
                  <FontAwesomeIcon icon={type.icon} size={16} color="#FF9D00" />
                  <Text style={styles.modalOptionText}>
                    {' '}{type.label}
                  </Text>
                </View>
              </TouchableOpacity>
            ))}
            <TouchableOpacity
              style={styles.modalCancel}
              onPress={() => setShowQuestionTypePicker(false)}
            >
              <Text style={styles.modalCancelText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Publish Success Modal */}
      <Modal
        visible={showPublishModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowPublishModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Survey Published! 🎉</Text>
            <Text style={styles.modalMessage}>
              Your survey is now live and ready to collect responses.
            </Text>
            
            {/* Survey Link Section */}
            <View style={styles.linkSection}>
              <Text style={styles.linkLabel}>Survey Link:</Text>
              <View style={styles.linkContainer}>
                <Text style={styles.linkText} numberOfLines={2}>
                  {surveyLink}
            </Text>
            <TouchableOpacity
                  style={styles.copyButton}
                  onPress={handleCopyLink}
                >
                  <FontAwesomeIcon icon={faSync} size={16} color="#FFFFFF" />
            </TouchableOpacity>
              </View>
            </View>

            {/* Sharing Options */}
            <View style={styles.sharingOptions}>
              <Text style={styles.sharingTitle}>Share your survey:</Text>
              
              <View style={styles.sharingButtons}>
                <TouchableOpacity
                  style={styles.shareIconButton}
                  onPress={handleShareWhatsApp}
                >
                  <FontAwesomeIcon icon={faComments} size={24} color="#25D366" />
                </TouchableOpacity>
                
                <TouchableOpacity
                  style={styles.shareIconButton}
                  onPress={handleShareMessenger}
                >
                  <FontAwesomeIcon icon={faShare} size={24} color="#0084FF" />
                </TouchableOpacity>
                
                <TouchableOpacity
                  style={styles.shareIconButton}
                  onPress={handleShareEmail}
                >
                  <FontAwesomeIcon icon={faEnvelope} size={24} color="#EA4335" />
                </TouchableOpacity>
              </View>
            </View>
            
            {/* Action Buttons */}
            <View style={styles.modalActions}>
              <TouchableOpacity
                style={styles.modalButtonSecondary}
                onPress={() => setShowPublishModal(false)}
              >
                <Text style={styles.modalButtonTextSecondary}>Close</Text>
              </TouchableOpacity>
              
              <TouchableOpacity
                style={styles.modalButtonPrimary}
                onPress={() => {
                  setShowPublishModal(false);
                  (navigation as any).navigate('SurveyList', { initialTab: 'published' });
                }}
              >
                <Text style={styles.modalButtonTextPrimary}>View Published Surveys</Text>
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
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  loadingTextContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  loadingText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#000000',
    marginLeft: 8,
  },
  loadingSubtext: {
    fontSize: 14,
    color: '#8E8E93',
    textAlign: 'center',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  errorIcon: {
    fontSize: 48,
    marginBottom: 16,
  },
  errorTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#000000',
    marginBottom: 8,
    textAlign: 'center',
  },
  errorText: {
    fontSize: 16,
    color: '#8E8E93',
    textAlign: 'center',
    marginBottom: 24,
    lineHeight: 22,
  },
  retryButton: {
    backgroundColor: '#007AFF',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
    marginBottom: 12,
  },
  retryButtonTextContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  retryButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
    marginLeft: 8,
  },
  backButton: {
    backgroundColor: '#F2F2F7',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#C6C6C8',
  },
  backButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#8E8E93',
  },
  scrollView: {
    flex: 1,
  },
  header: {
    backgroundColor: '#FF9D00',
    paddingVertical: 14,
    paddingHorizontal: 20,
    paddingTop: 43,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#E68A00',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  headerStatus: {
    alignItems: 'flex-end',
  },
  networkStatus: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  networkText: {
    fontSize: 12,
    fontWeight: '600',
  },
  autoSaveText: {
    fontSize: 10,
    color: '#007AFF',
    fontWeight: '600',
  },
  lastSavedText: {
    fontSize: 10,
    color: '#34C759',
    fontWeight: '600',
  },
  unsavedText: {
    fontSize: 10,
    color: '#FF9500',
    fontWeight: '600',
  },
  form: {
    padding: 20,
  },
  inputGroup: {
    marginBottom: 20,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000000',
    marginBottom: 8,
  },
  input: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#C6C6C8',
    borderRadius: 8,
    padding: 16,
    fontSize: 16,
    color: '#000000',
  },
  textArea: {
    minHeight: 80,
    textAlignVertical: 'top',
  },
  characterCount: {
    fontSize: 12,
    color: '#8E8E93',
    textAlign: 'right',
    marginTop: 4,
  },
  pickerButton: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#C6C6C8',
    borderRadius: 8,
    padding: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  pickerButtonText: {
    fontSize: 16,
    color: '#000000',
  },
  pickerArrow: {
    fontSize: 12,
    color: '#8E8E93',
  },
  questionsSection: {
    marginTop: 20,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#000000',
  },
  addQuestionButton: {
    backgroundColor: '#007AFF',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 6,
  },
  addQuestionButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  questionCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E5E5EA',
  },
  questionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  questionNumber: {
    fontSize: 14,
    fontWeight: '600',
    color: '#007AFF',
  },
  questionActions: {
    flexDirection: 'row',
    gap: 8,
  },
  actionButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 4,
    backgroundColor: '#F2F2F7',
    borderWidth: 1,
    borderColor: '#C6C6C8',
  },
  actionButtonText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#007AFF',
  },
  deleteButton: {
    backgroundColor: '#FF3B30',
    borderColor: '#FF3B30',
  },
  deleteButtonText: {
    color: '#FFFFFF',
  },
  questionEditor: {
    marginTop: 12,
  },
  questionTextInput: {
    backgroundColor: '#F2F2F7',
    borderWidth: 1,
    borderColor: '#C6C6C8',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    color: '#000000',
    marginBottom: 12,
    minHeight: 60,
    textAlignVertical: 'top',
  },
  questionSettings: {
    marginBottom: 12,
  },
  settingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  settingLabel: {
    fontSize: 14,
    color: '#000000',
  },
  optionsContainer: {
    marginBottom: 12,
  },
  optionsLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#000000',
    marginBottom: 8,
  },
  optionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  optionInput: {
    flex: 1,
    backgroundColor: '#F2F2F7',
    borderWidth: 1,
    borderColor: '#C6C6C8',
    borderRadius: 6,
    padding: 10,
    fontSize: 14,
    color: '#000000',
    marginRight: 8,
  },
  removeOption: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#FF3B30',
    alignItems: 'center',
    justifyContent: 'center',
  },
  removeOptionText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  addOptionButton: {
    backgroundColor: '#007AFF',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 6,
    alignSelf: 'flex-start',
  },
  addOptionText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  saveQuestionButton: {
    backgroundColor: '#34C759',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 6,
    alignSelf: 'flex-start',
  },
  saveQuestionButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  questionPreview: {
    padding: 12,
    backgroundColor: '#F2F2F7',
    borderRadius: 8,
  },
  questionPreviewText: {
    fontSize: 16,
    color: '#000000',
    marginBottom: 4,
  },
  questionTypeText: {
    fontSize: 12,
    color: '#8E8E93',
  },
  emptyState: {
    padding: 40,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 16,
    color: '#8E8E93',
    marginBottom: 4,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#8E8E93',
  },
  footer: {
    flexDirection: 'row',
    padding: 16,
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#C6C6C8',
  },
  draftButton: {
    flex: 1,
    backgroundColor: '#F2F2F7',
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
    marginRight: 8,
    borderWidth: 1,
    borderColor: '#C6C6C8',
  },
  draftButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#8E8E93',
  },
  publishButton: {
    flex: 1,
    backgroundColor: '#34C759',
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
    marginLeft: 8,
  },
  publishButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 20,
    width: '80%',
    maxHeight: '80%',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#000000',
    marginBottom: 16,
    textAlign: 'center',
  },
  modalMessage: {
    fontSize: 16,
    color: '#8E8E93',
    marginBottom: 20,
    textAlign: 'center',
  },
  modalOption: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E5EA',
  },
  modalOptionContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  modalOptionText: {
    fontSize: 16,
    color: '#000000',
  },
  modalCheckmark: {
    fontSize: 16,
    color: '#007AFF',
    fontWeight: 'bold',
  },
  modalCancel: {
    paddingVertical: 12,
    paddingHorizontal: 16,
    alignItems: 'center',
    marginTop: 8,
  },
  modalCancelText: {
    fontSize: 16,
    color: '#8E8E93',
  },
  modalButton: {
    backgroundColor: '#007AFF',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
    alignItems: 'center',
  },
  modalButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  linkSection: {
    marginVertical: 20,
    padding: 16,
    backgroundColor: '#F2F2F7',
    borderRadius: 8,
  },
  linkLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#000000',
    marginBottom: 8,
  },
  linkContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 6,
    padding: 12,
    borderWidth: 1,
    borderColor: '#C6C6C8',
  },
  linkText: {
    flex: 1,
    fontSize: 14,
    color: '#007AFF',
    marginRight: 8,
  },
  copyButton: {
    backgroundColor: '#007AFF',
    padding: 8,
    borderRadius: 4,
  },
  sharingOptions: {
    marginTop: 20,
  },
  sharingTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000000',
    marginBottom: 12,
    textAlign: 'center',
  },
  sharingButtons: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    marginTop: 16,
  },
  shareIconButton: {
    padding: 16,
    borderRadius: 50,
    backgroundColor: 'transparent',
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: 60,
    minHeight: 60,
  },
  // Modal Action Buttons
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 24,
  },
  modalButtonPrimary: {
    flex: 1,
    backgroundColor: '#34C759',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginLeft: 8,
  },
  modalButtonSecondary: {
    flex: 1,
    backgroundColor: '#F2F2F7',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginRight: 8,
  },
  modalButtonTextPrimary: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  modalButtonTextSecondary: {
    color: '#000000',
    fontSize: 16,
    fontWeight: '600',
  },
});

export default EditSurveyScreen;

// Preview Survey Screen
import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, Alert, TextInput, TouchableOpacity, Platform } from 'react-native';
import { useRoute } from '@react-navigation/native';
import FirebaseFirestoreService from '../../services/firebaseFirestore';
import { Survey, Question } from '../../types';
import { formatDate } from '../../utils/helpers';
import { QUESTION_TYPES } from '../../constants';
import { FontAwesomeIcon } from '@fortawesome/react-native-fontawesome';
import { 
  faCheck, 
  faStar, 
  faTimes, 
  faCamera, 
  faMapMarkerAlt 
} from '@fortawesome/free-solid-svg-icons';

const PreviewSurveyScreen: React.FC = () => {
  const route = useRoute();
  const surveyId = (route.params as any)?.surveyId;

  const [survey, setSurvey] = useState<Survey | null>(null);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [answers, setAnswers] = useState<{ [questionId: string]: any }>({});
  const [showValidation, setShowValidation] = useState(false);

  useEffect(() => {
    if (surveyId) {
      loadSurvey();
    }
  }, [surveyId]);

  const loadSurvey = async () => {
    try {
      console.log('📋 Loading survey for preview...', surveyId);
      const surveyData = await FirebaseFirestoreService.getSurvey(surveyId);
      if (surveyData) {
        setSurvey(surveyData);
        console.log('✅ Survey loaded for preview:', surveyData.title);
        const questionsData = await FirebaseFirestoreService.getQuestionsBySurvey(surveyId);
        setQuestions(questionsData);
        console.log(`✅ Loaded ${questionsData.length} questions for preview`);
      } else {
        console.log('❌ Survey not found for preview:', surveyId);
        Alert.alert('Error', 'Survey not found');
      }
    } catch (error) {
      console.error('Error loading survey for preview:', error);
      Alert.alert('Error', 'Failed to load survey');
    }
  };

  const handleAnswerChange = (questionId: string, value: any) => {
    setAnswers((prev) => ({
      ...prev,
      [questionId]: value,
    }));
  };

  const handleCheckboxChange = (questionId: string, optionId: string) => {
    const currentAnswers = answers[questionId] || [];
    const newAnswers = currentAnswers.includes(optionId)
      ? currentAnswers.filter((id: string) => id !== optionId)
      : [...currentAnswers, optionId];
    
    handleAnswerChange(questionId, newAnswers);
  };

  const handleReset = () => {
    setAnswers({});
    setShowValidation(false);
    Alert.alert('Reset', 'All answers have been cleared!');
  };

  const handleSubmitTest = () => {
    setShowValidation(true);
    
    // Check if all required questions are answered
    const unansweredRequired = questions.filter((q) => {
      if (!q.isRequired) return false;
      const answer = answers[q.id];
      if (answer === undefined || answer === null || answer === '') return true;
      if (Array.isArray(answer) && answer.length === 0) return true;
      return false;
    });

    if (unansweredRequired.length > 0) {
      Alert.alert(
        'Validation Error',
        `Please answer all required questions. ${unansweredRequired.length} required question(s) remaining.`
      );
      return;
    }

    Alert.alert(
      'Test Complete! ✅',
      `All ${questions.length} questions answered successfully!\n\nThis is just a preview - no data will be saved.`,
      [{ text: 'OK' }]
    );
  };

  const isQuestionAnswered = (questionId: string) => {
    const answer = answers[questionId];
    if (answer === undefined || answer === null || answer === '') return false;
    if (Array.isArray(answer) && answer.length === 0) return false;
    return true;
  };

  const renderQuestionPreview = (question: Question, index: number) => {
    const questionTypeInfo = QUESTION_TYPES.find((t) => t.value === question.questionType);
    const hasError = showValidation && question.isRequired && !isQuestionAnswered(question.id);

    return (
      <View key={question.id} style={[styles.questionCard, hasError && styles.questionCardError]}>
        <View style={styles.questionHeader}>
          <Text style={styles.questionNumber}>Q{index + 1}</Text>
          {question.isRequired && <Text style={styles.requiredBadge}>* Required</Text>}
        </View>

        <Text style={styles.questionText}>{question.questionText}</Text>

        <View style={styles.questionType}>
          <Text style={styles.questionTypeText}>
            {questionTypeInfo?.icon} {questionTypeInfo?.label}
          </Text>
        </View>

        {/* Multiple Choice */}
        {question.questionType === 'multipleChoice' && question.options && (
          <View style={styles.optionsContainer}>
            {question.options.map((option) => (
              <TouchableOpacity
                key={option.id}
                style={styles.optionButton}
                onPress={() => handleAnswerChange(question.id, option.id)}
              >
                <View style={styles.radioButton}>
                  {answers[question.id] === option.id && <View style={styles.radioButtonSelected} />}
                </View>
                <Text style={styles.optionText}>{option.text}</Text>
              </TouchableOpacity>
            ))}
          </View>
        )}

        {/* Checkbox */}
        {question.questionType === 'checkbox' && question.options && (
          <View style={styles.optionsContainer}>
            {question.options.map((option) => (
              <TouchableOpacity
                key={option.id}
                style={styles.optionButton}
                onPress={() => handleCheckboxChange(question.id, option.id)}
              >
                <View style={styles.checkbox}>
                  {(answers[question.id] || []).includes(option.id) && (
                    <FontAwesomeIcon icon={faCheck} size={12} color="#34C759" />
                  )}
                </View>
                <Text style={styles.optionText}>{option.text}</Text>
              </TouchableOpacity>
            ))}
          </View>
        )}

        {/* Dropdown */}
        {question.questionType === 'dropdown' && question.options && (
          <View style={styles.optionsContainer}>
            <Text style={styles.dropdownLabel}>Select an option:</Text>
            {question.options.map((option) => (
              <TouchableOpacity
                key={option.id}
                style={[
                  styles.dropdownOption,
                  answers[question.id] === option.id && styles.dropdownOptionSelected
                ]}
                onPress={() => handleAnswerChange(question.id, option.id)}
              >
                <Text style={[
                  styles.dropdownOptionText,
                  answers[question.id] === option.id && styles.dropdownOptionTextSelected
                ]}>
                  {option.text}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        )}

        {/* Short Answer */}
        {question.questionType === 'shortAnswer' && (
          <TextInput
            style={styles.textInput}
            placeholder="Type your answer here..."
            placeholderTextColor="#8E8E93"
            value={answers[question.id] || ''}
            onChangeText={(text) => handleAnswerChange(question.id, text)}
          />
        )}

        {/* Paragraph */}
        {question.questionType === 'paragraph' && (
          <TextInput
            style={[styles.textInput, styles.textArea]}
            placeholder="Type your detailed answer here..."
            placeholderTextColor="#8E8E93"
            value={answers[question.id] || ''}
            onChangeText={(text) => handleAnswerChange(question.id, text)}
            multiline
            numberOfLines={4}
            textAlignVertical="top"
          />
        )}

        {/* Rating */}
        {question.questionType === 'rating' && (
          <View style={styles.ratingContainer}>
            {[1, 2, 3, 4, 5].map((rating) => (
              <TouchableOpacity
                key={rating}
                onPress={() => handleAnswerChange(question.id, rating)}
              >
                <Text style={styles.ratingStar}>
                  <FontAwesomeIcon 
                    icon={faStar} 
                    size={20} 
                    color={answers[question.id] >= rating ? '#FFD700' : '#D1D1D6'} 
                  />
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        )}

        {/* Yes/No */}
        {question.questionType === 'yesNo' && (
          <View style={styles.yesNoContainer}>
            <TouchableOpacity
              style={[
                styles.yesNoButton,
                answers[question.id] === 'yes' && styles.yesNoButtonSelected
              ]}
              onPress={() => handleAnswerChange(question.id, 'yes')}
            >
              <Text style={[
                styles.yesNoButtonText,
                answers[question.id] === 'yes' && styles.yesNoButtonTextSelected
              ]}>
                <FontAwesomeIcon icon={faCheck} size={16} color="#34C759" /> Yes
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.yesNoButton,
                answers[question.id] === 'no' && styles.yesNoButtonSelected
              ]}
              onPress={() => handleAnswerChange(question.id, 'no')}
            >
              <Text style={[
                styles.yesNoButtonText,
                answers[question.id] === 'no' && styles.yesNoButtonTextSelected
              ]}>
                <FontAwesomeIcon icon={faTimes} size={16} color="#FF3B30" /> No
              </Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Date */}
        {question.questionType === 'date' && (
          <TextInput
            style={styles.textInput}
            placeholder="YYYY-MM-DD"
            placeholderTextColor="#8E8E93"
            value={answers[question.id] || ''}
            onChangeText={(text) => handleAnswerChange(question.id, text)}
          />
        )}

        {/* Number */}
        {question.questionType === 'number' && (
          <TextInput
            style={styles.textInput}
            placeholder="Enter a number"
            placeholderTextColor="#8E8E93"
            value={answers[question.id]?.toString() || ''}
            onChangeText={(text) => handleAnswerChange(question.id, text)}
            keyboardType="numeric"
          />
        )}

        {/* Image */}
        {question.questionType === 'image' && (
          <TouchableOpacity
            style={styles.imageUploadButton}
            onPress={() => {
              handleAnswerChange(question.id, 'image_selected');
              Alert.alert('Test Mode', 'Image upload simulated ✓');
            }}
          >
            <Text style={styles.imageUploadText}>
              {answers[question.id] ? (
                <>
                  <FontAwesomeIcon icon={faCheck} size={16} color="#34C759" /> Image Selected
                </>
              ) : (
                <>
                  <FontAwesomeIcon icon={faCamera} size={16} color="#FF9D00" /> Tap to Select Image
                </>
              )}
            </Text>
          </TouchableOpacity>
        )}

        {/* Location */}
        {question.questionType === 'location' && (
          <TouchableOpacity
            style={styles.locationButton}
            onPress={() => {
              handleAnswerChange(question.id, 'location_captured');
              Alert.alert('Test Mode', 'GPS location simulated ✓');
            }}
          >
            <Text style={styles.locationButtonText}>
              {answers[question.id] ? (
                <>
                  <FontAwesomeIcon icon={faCheck} size={16} color="#34C759" /> Location Captured
                </>
              ) : (
                <>
                  <FontAwesomeIcon icon={faMapMarkerAlt} size={16} color="#FF9D00" /> Tap to Capture Location
                </>
              )}
            </Text>
          </TouchableOpacity>
        )}

        {hasError && (
          <Text style={styles.errorText}>This question is required</Text>
        )}
      </View>
    );
  };

  if (!survey) {
    return (
      <View style={styles.container}>
        <Text style={styles.loadingText}>Loading...</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>{survey.title}</Text>
        {survey.description && <Text style={styles.description}>{survey.description}</Text>}

        <View style={styles.metadata}>
          <View style={styles.metadataItem}>
            <Text style={styles.metadataLabel}>Category:</Text>
            <Text style={styles.metadataValue}>{survey.category}</Text>
          </View>

          <View style={styles.metadataItem}>
            <Text style={styles.metadataLabel}>Created:</Text>
            <Text style={styles.metadataValue}>{formatDate(survey.createdAt)}</Text>
          </View>

          {survey.targetGroup && (
            <View style={styles.metadataItem}>
              <Text style={styles.metadataLabel}>Target:</Text>
              <Text style={styles.metadataValue}>{survey.targetGroup}</Text>
            </View>
          )}

          <View style={styles.metadataItem}>
            <Text style={styles.metadataLabel}>Status:</Text>
            <Text style={[styles.metadataValue, styles.statusBadge]}>{survey.status.toUpperCase()}</Text>
          </View>
        </View>
      </View>

      <View style={styles.questionsSection}>
        <View style={styles.testModeHeader}>
          <Text style={styles.sectionTitle}>Test Survey ({questions.length} questions)</Text>
          <Text style={styles.testModeNote}>
            Answer the questions below to test your survey. This is a preview mode - no data will be saved.
          </Text>
        </View>
        {questions.map((question, index) => renderQuestionPreview(question, index))}
      </View>

      {questions.length === 0 && (
        <View style={styles.emptyState}>
          <Text style={styles.emptyText}>No questions added yet</Text>
        </View>
      )}

      {questions.length > 0 && (
        <View style={styles.actionButtons}>
          <TouchableOpacity style={styles.resetButton} onPress={handleReset}>
            <Text style={styles.resetButtonText}>Reset Answers</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.submitButton} onPress={handleSubmitTest}>
            <Text style={styles.submitButtonText}>Test Submit</Text>
          </TouchableOpacity>
        </View>
      )}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F2F2F7',
  },
  loadingText: {
    flex: 1,
    textAlign: 'center',
    marginTop: 50,
    fontSize: 16,
    color: '#8E8E93',
  },
  header: {
    backgroundColor: '#FFFFFF',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#C6C6C8',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#000000',
    marginBottom: 8,
  },
  description: {
    fontSize: 16,
    color: '#8E8E93',
    marginBottom: 16,
  },
  metadata: {
    marginTop: 12,
  },
  metadataItem: {
    flexDirection: 'row',
    marginBottom: 8,
  },
  metadataLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#000000',
    marginRight: 8,
  },
  metadataValue: {
    fontSize: 14,
    color: '#8E8E93',
  },
  statusBadge: {
    color: '#007AFF',
    fontWeight: '600',
  },
  questionsSection: {
    padding: 16,
  },
  testModeHeader: {
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#000000',
    marginBottom: 8,
  },
  testModeNote: {
    fontSize: 14,
    color: '#8E8E93',
    fontStyle: 'italic',
  },
  questionCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
  },
  questionCardError: {
    borderWidth: 2,
    borderColor: '#FF3B30',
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
  requiredBadge: {
    fontSize: 12,
    color: '#FF3B30',
    fontWeight: '600',
  },
  questionText: {
    fontSize: 16,
    color: '#000000',
    marginBottom: 12,
  },
  questionType: {
    marginBottom: 12,
  },
  questionTypeText: {
    fontSize: 12,
    color: '#8E8E93',
  },
  // Interactive question styles
  optionsContainer: {
    marginTop: 8,
  },
  optionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderRadius: 8,
    backgroundColor: '#F2F2F7',
    marginBottom: 8,
  },
  radioButton: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: '#007AFF',
    marginRight: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioButtonSelected: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#007AFF',
  },
  checkbox: {
    width: 20,
    height: 20,
    borderRadius: 4,
    borderWidth: 2,
    borderColor: '#007AFF',
    marginRight: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxSelected: {
    fontSize: 14,
    color: '#007AFF',
    fontWeight: 'bold',
  },
  optionText: {
    fontSize: 14,
    color: '#000000',
    flex: 1,
  },
  dropdownLabel: {
    fontSize: 14,
    color: '#8E8E93',
    marginBottom: 8,
  },
  dropdownOption: {
    padding: 12,
    borderRadius: 8,
    backgroundColor: '#F2F2F7',
    marginBottom: 8,
  },
  dropdownOptionSelected: {
    backgroundColor: '#007AFF',
  },
  dropdownOptionText: {
    fontSize: 14,
    color: '#000000',
  },
  dropdownOptionTextSelected: {
    color: '#FFFFFF',
  },
  textInput: {
    backgroundColor: '#F2F2F7',
    borderRadius: 8,
    padding: 12,
    marginTop: 8,
    fontSize: 14,
    color: '#000000',
    borderWidth: 1,
    borderColor: '#E5E5EA',
  },
  textArea: {
    minHeight: 100,
    paddingTop: 12,
  },
  ratingContainer: {
    flexDirection: 'row',
    marginTop: 8,
    gap: 8,
  },
  ratingStar: {
    fontSize: 32,
  },
  yesNoContainer: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 8,
  },
  yesNoButton: {
    flex: 1,
    padding: 12,
    borderRadius: 8,
    backgroundColor: '#F2F2F7',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#E5E5EA',
  },
  yesNoButtonSelected: {
    backgroundColor: '#007AFF',
    borderColor: '#007AFF',
  },
  yesNoButtonText: {
    fontSize: 16,
    color: '#000000',
    fontWeight: '600',
  },
  yesNoButtonTextSelected: {
    color: '#FFFFFF',
  },
  imageUploadButton: {
    backgroundColor: '#F2F2F7',
    borderRadius: 8,
    padding: 20,
    alignItems: 'center',
    marginTop: 8,
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: '#007AFF',
  },
  imageUploadText: {
    fontSize: 16,
    color: '#007AFF',
    fontWeight: '600',
  },
  locationButton: {
    backgroundColor: '#F2F2F7',
    borderRadius: 8,
    padding: 20,
    alignItems: 'center',
    marginTop: 8,
    borderWidth: 2,
    borderColor: '#007AFF',
  },
  locationButtonText: {
    fontSize: 16,
    color: '#007AFF',
    fontWeight: '600',
  },
  errorText: {
    fontSize: 12,
    color: '#FF3B30',
    marginTop: 8,
    fontWeight: '600',
  },
  actionButtons: {
    flexDirection: 'row',
    padding: 16,
    gap: 12,
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#E5E5EA',
  },
  resetButton: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    backgroundColor: '#F2F2F7',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#8E8E93',
  },
  resetButtonText: {
    fontSize: 14,
    color: '#8E8E93',
    fontWeight: '600',
  },
  submitButton: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    backgroundColor: '#000000',
    alignItems: 'center',
  },
  submitButtonText: {
    fontSize: 14,
    color: '#FF9D00',
    fontWeight: '600',
  },
  emptyState: {
    padding: 40,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 16,
    color: '#8E8E93',
  },
});

export default PreviewSurveyScreen;



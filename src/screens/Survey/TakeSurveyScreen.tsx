// Take Survey Screen
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { useRoute, useNavigation } from '@react-navigation/native';
import { useAuth } from '../../contexts/AuthContext';
import FirebaseFirestoreService from '../../services/firebaseFirestore';
import EventService from '../../services/eventService';
import { Survey, Question, Response, Answer } from '../../types';
import { generateId } from '../../utils/helpers';
import { FontAwesomeIcon } from '@fortawesome/react-native-fontawesome';
import { 
  faStar, 
  faCheck, 
  faTimes, 
  faCalendar, 
  faCamera, 
  faMapMarkerAlt 
} from '@fortawesome/free-solid-svg-icons';

const TakeSurveyScreen: React.FC = () => {
  const route = useRoute();
  const navigation = useNavigation();
  const { user } = useAuth();
  const surveyId = (route.params as any)?.surveyId;

  const [survey, setSurvey] = useState<Survey | null>(null);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [answers, setAnswers] = useState<{ [key: string]: any }>({});

  useEffect(() => {
    if (surveyId) {
      loadSurvey();
    }
  }, [surveyId]);

  const loadSurvey = async () => {
    try {
      console.log('📋 Loading survey for taking...', surveyId);
      const surveyData = await FirebaseFirestoreService.getSurvey(surveyId);
      if (surveyData) {
        setSurvey(surveyData);
        const questionsData = await FirebaseFirestoreService.getQuestionsBySurvey(surveyId);
        setQuestions(questionsData);
        console.log(`✅ Loaded survey: ${surveyData.title} with ${questionsData.length} questions`);
      } else {
        Alert.alert('Error', 'Survey not found.');
        if (navigation.canGoBack()) {
          navigation.goBack();
        } else {
          navigation.navigate('Main');
        }
      }
    } catch (error) {
      console.error('Error loading survey:', error);
      Alert.alert('Error', 'Failed to load survey');
    }
  };

  const handleAnswerChange = (questionId: string, value: any) => {
    setAnswers({ ...answers, [questionId]: value });
  };


  const handleSubmit = async () => {
    // Validate all required questions are answered
    for (const question of questions) {
      if (question.isRequired && !answers[question.id]) {
        Alert.alert('Incomplete', `Please answer all required questions`);
        return;
      }
    }

    Alert.alert(
      'Submit Survey',
      'Are you sure you want to submit this survey?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Submit',
          onPress: async () => {
            try {
              const responseAnswers: Answer[] = Object.keys(answers).map((questionId) => ({
                questionId,
                value: answers[questionId],
              }));

              const response: Response = {
                id: generateId(),
                surveyId,
                respondentId: user?.id || '',
                answers: responseAnswers,
                completedAt: new Date().toISOString(),
                syncStatus: 'pending',
              };

              // Save response to Firebase Firestore
              console.log('🔥 Firebase: Saving survey response...');
              await FirebaseFirestoreService.saveResponse(response);
              
              // Emit real-time events for dashboard updates
              console.log('📡 Emitting response created event...');
              EventService.emitResponseCreated(response);
              EventService.emitDashboardRefresh();

              Alert.alert('Success', 'Survey submitted successfully', [
                { text: 'OK', onPress: () => {
                  if (navigation.canGoBack()) {
                    navigation.goBack();
                  } else {
                    navigation.navigate('Main');
                  }
                }},
              ]);
            } catch (error) {
              console.error('Error submitting survey:', error);
              Alert.alert('Error', 'Failed to submit survey');
            }
          },
        },
      ]
    );
  };

  const renderQuestionInput = (question: Question) => {
    const value = answers[question.id];

    switch (question.questionType) {
      case 'shortAnswer':
        return (
          <TextInput
            style={styles.input}
            placeholder="Enter your answer"
            value={value || ''}
            onChangeText={(text) => handleAnswerChange(question.id, text)}
          />
        );

      case 'paragraph':
        return (
          <TextInput
            style={[styles.input, styles.textArea]}
            placeholder="Enter your answer"
            value={value || ''}
            onChangeText={(text) => handleAnswerChange(question.id, text)}
            multiline
            numberOfLines={4}
          />
        );

      case 'multipleChoice':
        return (
          <View style={styles.optionsContainer}>
            {question.options?.map((option) => (
              <TouchableOpacity
                key={option.id}
                style={styles.optionButton}
                onPress={() => handleAnswerChange(question.id, option.text)}
              >
                <Text style={styles.radioButton}>
                  {value === option.text ? '⦿' : '○'}
                </Text>
                <Text style={styles.optionText}>{option.text}</Text>
              </TouchableOpacity>
            ))}
          </View>
        );

      case 'checkbox':
        return (
          <View style={styles.optionsContainer}>
            {question.options?.map((option) => {
              const selectedValues = value || [];
              const isSelected = selectedValues.includes(option.text);

              return (
                <TouchableOpacity
                  key={option.id}
                  style={styles.optionButton}
                  onPress={() => {
                    let newValues;
                    if (isSelected) {
                      newValues = selectedValues.filter((v: string) => v !== option.text);
                    } else {
                      newValues = [...selectedValues, option.text];
                    }
                    handleAnswerChange(question.id, newValues);
                  }}
                >
                  <Text style={styles.checkboxButton}>{isSelected ? '☑' : '☐'}</Text>
                  <Text style={styles.optionText}>{option.text}</Text>
                </TouchableOpacity>
              );
            })}
          </View>
        );

      case 'rating':
        return (
          <View style={styles.ratingContainer}>
            {[1, 2, 3, 4, 5].map((star) => (
              <TouchableOpacity
                key={star}
                onPress={() => handleAnswerChange(question.id, star)}
              >
                <FontAwesomeIcon 
                  icon={faStar} 
                  size={24} 
                  color={value >= star ? '#FFD700' : '#D1D1D6'} 
                />
              </TouchableOpacity>
            ))}
          </View>
        );

      case 'yesNo':
        return (
          <View style={styles.yesNoContainer}>
            <TouchableOpacity
              style={[styles.yesNoButton, value === true && styles.yesNoButtonSelected]}
              onPress={() => handleAnswerChange(question.id, true)}
            >
              <Text style={[styles.yesNoText, value === true && styles.yesNoTextSelected]}>
                <FontAwesomeIcon icon={faCheck} size={16} color="#34C759" /> Yes
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.yesNoButton, value === false && styles.yesNoButtonSelected]}
              onPress={() => handleAnswerChange(question.id, false)}
            >
              <Text style={[styles.yesNoText, value === false && styles.yesNoTextSelected]}>
                <FontAwesomeIcon icon={faTimes} size={16} color="#FF3B30" /> No
              </Text>
            </TouchableOpacity>
          </View>
        );

      case 'number':
        return (
          <TextInput
            style={styles.input}
            placeholder="Enter a number"
            value={value?.toString() || ''}
            onChangeText={(text) => handleAnswerChange(question.id, parseFloat(text) || 0)}
            keyboardType="numeric"
          />
        );

      case 'date':
        return (
          <TouchableOpacity style={styles.dateButton}>
            <Text style={styles.dateText}>
              {value ? value : (
                <>
                  <FontAwesomeIcon icon={faCalendar} size={16} color="#8E8E93" /> Select Date
                </>
              )}
            </Text>
          </TouchableOpacity>
        );

      case 'image':
        return (
          <TouchableOpacity style={styles.imageButton}>
            <Text style={styles.imageText}>
              <FontAwesomeIcon icon={faCamera} size={16} color="#FF9D00" /> {value ? 'Change Image' : 'Upload Image'}
            </Text>
          </TouchableOpacity>
        );

      case 'location':
        return (
          <TouchableOpacity style={styles.locationButton}>
            <Text style={styles.locationText}>
              <FontAwesomeIcon icon={faMapMarkerAlt} size={16} color="#FF9D00" /> {value ? 'Location Captured' : 'Capture Location'}
            </Text>
          </TouchableOpacity>
        );

      default:
        return <Text>Unsupported question type</Text>;
    }
  };

  if (!survey || questions.length === 0) {
    return (
      <View style={styles.container}>
        <Text style={styles.loadingText}>Loading survey...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView style={styles.scrollView}>
        <View style={styles.header}>
          <Text style={styles.surveyTitle}>{survey.title}</Text>
          <Text style={styles.surveyDescription}>{survey.description}</Text>
        </View>

        {/* All Questions Displayed Vertically */}
        {questions.map((question, index) => (
          <View key={question.id} style={styles.questionContainer}>
            <Text style={styles.questionNumber}>Question {index + 1}</Text>
            <Text style={styles.questionText}>
              {question.questionText}
              {question.isRequired && <Text style={styles.required}> *</Text>}
            </Text>

            {renderQuestionInput(question)}
          </View>
        ))}
      </ScrollView>

      {/* Submit Button */}
      <View style={styles.footer}>
        <TouchableOpacity style={styles.submitButton} onPress={handleSubmit}>
          <Text style={styles.submitButtonText}>Submit Survey</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F2F2F7',
  },
  loadingText: {
    textAlign: 'center',
    marginTop: 50,
    fontSize: 16,
    color: '#8E8E93',
  },
  progressBar: {
    height: 4,
    backgroundColor: '#E0E0E0',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#007AFF',
  },
  scrollView: {
    flex: 1,
  },
  header: {
    backgroundColor: '#FFFFFF',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#C6C6C8',
  },
  surveyTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#000000',
    marginBottom: 8,
  },
  surveyDescription: {
    fontSize: 16,
    color: '#8E8E93',
    lineHeight: 22,
  },
  questionNumber: {
    fontSize: 14,
    fontWeight: '600',
    color: '#007AFF',
    marginBottom: 8,
  },
  questionContainer: {
    padding: 20,
    backgroundColor: '#FFFFFF',
    marginBottom: 10,
    borderRadius: 8,
    marginHorizontal: 10,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  questionText: {
    fontSize: 18,
    color: '#000000',
    marginBottom: 20,
    fontWeight: '500',
  },
  required: {
    color: '#FF3B30',
  },
  input: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#C6C6C8',
    borderRadius: 8,
    padding: 16,
    fontSize: 16,
  },
  textArea: {
    minHeight: 100,
    textAlignVertical: 'top',
  },
  optionsContainer: {
    marginBottom: 12,
  },
  optionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#C6C6C8',
    marginBottom: 12,
  },
  radioButton: {
    fontSize: 24,
    marginRight: 12,
    color: '#007AFF',
  },
  checkboxButton: {
    fontSize: 24,
    marginRight: 12,
    color: '#007AFF',
  },
  optionText: {
    fontSize: 16,
    color: '#000000',
  },
  ratingContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    padding: 16,
  },
  star: {
    fontSize: 40,
    marginHorizontal: 4,
  },
  yesNoContainer: {
    flexDirection: 'row',
  },
  yesNoButton: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: '#C6C6C8',
    alignItems: 'center',
    marginHorizontal: 6,
  },
  yesNoButtonSelected: {
    borderColor: '#007AFF',
    backgroundColor: '#007AFF',
  },
  yesNoText: {
    fontSize: 16,
    color: '#000000',
    fontWeight: '600',
  },
  yesNoTextSelected: {
    color: '#FFFFFF',
  },
  dateButton: {
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#C6C6C8',
  },
  dateText: {
    fontSize: 16,
    color: '#000000',
  },
  imageButton: {
    backgroundColor: '#007AFF',
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  imageText: {
    fontSize: 16,
    color: '#FFFFFF',
    fontWeight: '600',
  },
  locationButton: {
    backgroundColor: '#007AFF',
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  locationText: {
    fontSize: 16,
    color: '#FFFFFF',
    fontWeight: '600',
  },
  footer: {
    flexDirection: 'row',
    padding: 16,
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#C6C6C8',
  },
  navButton: {
    flex: 1,
    backgroundColor: '#007AFF',
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
    marginHorizontal: 6,
  },
  navButtonDisabled: {
    backgroundColor: '#C6C6C8',
  },
  navButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  submitButton: {
    flex: 1,
    backgroundColor: '#000000', // Changed to black
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  submitButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
});

export default TakeSurveyScreen;



// AI Create Survey Screen with Voice Recognition
import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
  ActivityIndicator,
  Animated,
  Dimensions,
} from 'react-native';
import { useAuth } from '../../contexts/AuthContext';
import { useNavigation } from '@react-navigation/native';
import { FontAwesomeIcon } from '@fortawesome/react-native-fontawesome';
import { 
  faMicrophone, 
  faMicrophoneSlash, 
  faRobot, 
  faMagic, 
  faPlay, 
  faStop,
  faSave,
  faEdit,
  faTrash,
  faPlus,
  faCheck,
  faArrowLeft
} from '@fortawesome/free-solid-svg-icons';
import * as Speech from 'expo-speech';
import Voice from '@react-native-voice/voice';
import LoadingPopup from '../../components/common/LoadingPopup';
import { Survey, Question, QuestionType } from '../../types';
import { generateId } from '../../utils/helpers';

const { width } = Dimensions.get('window');

interface AIGeneratedSurvey {
  title: string;
  description: string;
  category: string;
  questions: Array<{
    text: string;
    type: QuestionType;
    options?: string[];
    required: boolean;
  }>;
}

const AICreateSurveyScreen: React.FC = () => {
  const { user } = useAuth();
  const navigation = useNavigation();
  
  // Voice recognition states
  const [isListening, setIsListening] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [voiceText, setVoiceText] = useState('');
  const [isVoiceAvailable, setIsVoiceAvailable] = useState(false);
  
  // AI processing states
  const [prompt, setPrompt] = useState('');
  const [aiResponse, setAiResponse] = useState('');
  const [generatedSurvey, setGeneratedSurvey] = useState<AIGeneratedSurvey | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [loadingMessage, setLoadingMessage] = useState('');
  
  // Text input ref for focusing
  const textInputRef = useRef<TextInput>(null);
  
  // Animation refs
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const waveAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Initialize voice recognition with error handling
    try {
      if (Voice && typeof Voice.start === 'function') {
        Voice.onSpeechStart = onSpeechStart;
        Voice.onSpeechEnd = onSpeechEnd;
        Voice.onSpeechResults = onSpeechResults;
        Voice.onSpeechError = onSpeechError;
        setIsVoiceAvailable(true);
        console.log('🎤 Voice recognition initialized successfully');
      } else {
        setIsVoiceAvailable(false);
        console.log('⚠️ Voice recognition not available');
      }
    } catch (error) {
      setIsVoiceAvailable(false);
      console.error('❌ Error initializing voice recognition:', error);
    }

    return () => {
      try {
        if (Voice && typeof Voice.destroy === 'function') {
          Voice.destroy().then(Voice.removeAllListeners);
        }
      } catch (error) {
        console.error('❌ Error cleaning up voice recognition:', error);
      }
    };
  }, []);

  // Voice recognition handlers
  const onSpeechStart = () => {
    console.log('🎤 Voice recognition started');
    setIsListening(true);
    startPulseAnimation();
  };

  const onSpeechEnd = () => {
    console.log('🎤 Voice recognition ended');
    setIsListening(false);
    stopPulseAnimation();
  };

  const onSpeechResults = (e: any) => {
    const results = e.value || [];
    if (results.length > 0) {
      const spokenText = results[0];
      setVoiceText(spokenText);
      setPrompt(spokenText);
      console.log('🎤 Voice transcript:', spokenText);
    }
  };

  const onSpeechError = (e: any) => {
    console.error('🎤 Voice recognition error:', e);
    setIsListening(false);
    stopPulseAnimation();
    Alert.alert('Voice Recognition Error', 'Failed to recognize speech. Please try again.');
  };

  // Animation functions
  const startPulseAnimation = () => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.2,
          duration: 800,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 800,
          useNativeDriver: true,
        }),
      ])
    ).start();
  };

  const stopPulseAnimation = () => {
    pulseAnim.stopAnimation();
    Animated.timing(pulseAnim, {
      toValue: 1,
      duration: 200,
      useNativeDriver: true,
    }).start();
  };

  // Voice recognition functions
  const startListening = async () => {
    try {
      console.log('🎤 Starting voice recognition...');
      setVoiceText('');
      setIsListening(true);
      
      // Check if Voice is available and properly initialized
      if (!Voice || typeof Voice.start !== 'function') {
        console.log('⚠️ Voice recognition not available, falling back to text input');
        setIsListening(false);
        Alert.alert(
          'Voice Input Unavailable', 
          'Voice recognition is not available on this device. Please use the text input field below to describe your survey.',
          [{ text: 'OK' }]
        );
        return;
      }
      
      // Try to start voice recognition with better error handling
      await Voice.start('en-US');
      console.log('🎤 Voice recognition started successfully');
    } catch (error) {
      console.error('❌ Error starting voice recognition:', error);
      setIsListening(false);
      
      // Don't show alert for common errors, just log and continue
      console.log('🎤 Voice recognition failed, user can use text input instead');
    }
  };

  const stopListening = async () => {
    try {
      console.log('🎤 Stopping voice recognition...');
      if (Voice && typeof Voice.stop === 'function') {
        await Voice.stop();
      }
      setIsListening(false);
      console.log('🎤 Voice recognition stopped');
    } catch (error) {
      console.error('❌ Error stopping voice recognition:', error);
      setIsListening(false);
    }
  };

  // AI Survey Generation
  const generateSurveyWithAI = async (userPrompt: string) => {
    try {
      setIsGenerating(true);
      setLoadingMessage('AI is analyzing your request...');
      
      // Simulate AI processing with realistic delay
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // Mock AI response based on prompt analysis
      const mockSurvey = generateMockSurvey(userPrompt);
      setGeneratedSurvey(mockSurvey);
      
      const questionCount = mockSurvey.questions.length;
      const detectedCount = extractQuestionCount(userPrompt.toLowerCase());
      
      let responseMessage = `I've created a survey based on your request: "${userPrompt}". `;
      
      if (detectedCount !== 5) { // If user specified a count
        responseMessage += `I detected you wanted ${detectedCount} questions and generated exactly ${questionCount} questions. `;
      } else {
        responseMessage += `I generated ${questionCount} questions covering the topics you mentioned. `;
      }
      
      responseMessage += `The survey focuses on ${mockSurvey.category.toLowerCase()} and includes various question types to gather comprehensive feedback.`;
      
      setAiResponse(responseMessage);
      
      console.log('🤖 AI generated survey:', mockSurvey);
    } catch (error) {
      console.error('AI generation error:', error);
      Alert.alert('Error', 'Failed to generate survey. Please try again.');
    } finally {
      setIsGenerating(false);
    }
  };

  // Enhanced AI survey generation with intelligent question count detection
  const generateMockSurvey = (prompt: string): AIGeneratedSurvey => {
    const lowerPrompt = prompt.toLowerCase();
    
    // Extract desired number of questions from prompt
    const questionCount = extractQuestionCount(lowerPrompt);
    console.log('🤖 Extracted question count:', questionCount);
    
    // Extract custom title from prompt
    const customTitle = extractCustomTitle(prompt);
    console.log('🤖 Extracted custom title:', customTitle);
    
    // Analyze prompt to determine survey type and generate appropriate questions
    const surveyTemplate = getSurveyTemplate(lowerPrompt);
    const generatedQuestions = generateQuestionsForTemplate(surveyTemplate, questionCount);
    
    return {
      title: customTitle || surveyTemplate.title,
      description: surveyTemplate.description,
      category: surveyTemplate.category,
      questions: generatedQuestions
    };
  };

  // Extract custom title from user prompt
  const extractCustomTitle = (prompt: string): string | null => {
    // Look for title patterns
    const titlePatterns = [
      /title[:\s]+["']([^"']+)["']/i,
      /name[:\s]+["']([^"']+)["']/i,
      /call[:\s]+it[:\s]+["']([^"']+)["']/i,
      /survey[:\s]+called[:\s]+["']([^"']+)["']/i,
      /create[:\s]+a[:\s]+survey[:\s]+called[:\s]+["']([^"']+)["']/i,
      /generate[:\s]+a[:\s]+survey[:\s]+called[:\s]+["']([^"']+)["']/i,
      /make[:\s]+a[:\s]+survey[:\s]+called[:\s]+["']([^"']+)["']/i,
      /["']([^"']+)["'][:\s]+survey/i,
      /survey[:\s]+["']([^"']+)["']/i
    ];

    for (const pattern of titlePatterns) {
      const match = prompt.match(pattern);
      if (match && match[1]) {
        const title = match[1].trim();
        if (title.length > 0 && title.length <= 100) { // Reasonable title length
          return title;
        }
      }
    }

    // Look for "about" patterns that might contain titles
    const aboutPatterns = [
      /survey[:\s]+about[:\s]+([^,.\n]+)/i,
      /create[:\s]+a[:\s]+survey[:\s]+about[:\s]+([^,.\n]+)/i,
      /generate[:\s]+a[:\s]+survey[:\s]+about[:\s]+([^,.\n]+)/i
    ];

    for (const pattern of aboutPatterns) {
      const match = prompt.match(pattern);
      if (match && match[1]) {
        const title = match[1].trim();
        if (title.length > 0 && title.length <= 100) {
          // Capitalize first letter of each word
          return title.split(' ').map(word => 
            word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()
          ).join(' ');
        }
      }
    }

    return null;
  };

  // Extract number of questions from user prompt
  const extractQuestionCount = (prompt: string): number => {
    // Look for explicit number mentions
    const numberPatterns = [
      /(\d+)\s*questions?/,
      /(\d+)\s*items?/,
      /(\d+)\s*points?/,
      /create\s*(\d+)/,
      /generate\s*(\d+)/,
      /make\s*(\d+)/,
      /(\d+)\s*in\s*the\s*survey/,
      /survey\s*with\s*(\d+)/,
      /(\d+)\s*questions?\s*about/,
      /about\s*(\d+)\s*questions?/
    ];

    for (const pattern of numberPatterns) {
      const match = prompt.match(pattern);
      if (match) {
        const count = parseInt(match[1]);
        if (count >= 1 && count <= 20) { // Reasonable range
          return count;
        }
      }
    }

    // Look for word-based number mentions
    const wordNumbers: { [key: string]: number } = {
      'one': 1, 'two': 2, 'three': 3, 'four': 4, 'five': 5,
      'six': 6, 'seven': 7, 'eight': 8, 'nine': 9, 'ten': 10,
      'eleven': 11, 'twelve': 12, 'thirteen': 13, 'fourteen': 14, 'fifteen': 15,
      'sixteen': 16, 'seventeen': 17, 'eighteen': 18, 'nineteen': 19, 'twenty': 20
    };

    for (const [word, number] of Object.entries(wordNumbers)) {
      if (prompt.includes(word + ' questions') || prompt.includes(word + ' items')) {
        return number;
      }
    }

    // Default to 5 questions if no specific count mentioned
    return 5;
  };

  // Get survey template based on prompt analysis
  const getSurveyTemplate = (prompt: string) => {
    if (prompt.includes('customer') || prompt.includes('satisfaction') || prompt.includes('service')) {
      return {
        title: 'Customer Satisfaction Survey',
        description: 'Help us understand your experience with our services',
        category: 'Customer Feedback',
        baseQuestions: [
          'How satisfied are you with our service?',
          'What is your overall experience rating?',
          'How likely are you to recommend us?',
          'What could we improve?',
          'How would you rate our customer support?',
          'What is your preferred communication method?',
          'How often do you use our services?',
          'What features do you value most?',
          'How would you rate our response time?',
          'What additional services would you like?'
        ]
      };
    } else if (prompt.includes('employee') || prompt.includes('workplace') || prompt.includes('job')) {
      return {
        title: 'Employee Feedback Survey',
        description: 'Share your thoughts about the workplace environment',
        category: 'HR',
        baseQuestions: [
          'How would you rate your job satisfaction?',
          'What is your department?',
          'How would you rate your work-life balance?',
          'What suggestions do you have for improvement?',
          'How would you rate your manager?',
          'What training opportunities interest you?',
          'How would you rate the company culture?',
          'What benefits do you value most?',
          'How would you rate communication in the company?',
          'What career development opportunities do you seek?'
        ]
      };
    } else if (prompt.includes('event') || prompt.includes('conference') || prompt.includes('meeting')) {
      return {
        title: 'Event Feedback Survey',
        description: 'Tell us about your experience at our event',
        category: 'Events',
        baseQuestions: [
          'How would you rate the event overall?',
          'What was your favorite part?',
          'Would you attend similar events in the future?',
          'How would you rate the speakers?',
          'What topics would you like to see covered?',
          'How would you rate the venue?',
          'How would you rate the networking opportunities?',
          'What improvements would you suggest?',
          'How did you hear about this event?',
          'Would you recommend this event to others?'
        ]
      };
    } else if (prompt.includes('product') || prompt.includes('feature') || prompt.includes('app')) {
      return {
        title: 'Product Feedback Survey',
        description: 'Help us improve our product based on your experience',
        category: 'Product Feedback',
        baseQuestions: [
          'How would you rate our product overall?',
          'What features do you use most?',
          'What features are missing?',
          'How would you rate the user interface?',
          'What improvements would you suggest?',
          'How likely are you to continue using our product?',
          'What is your primary use case?',
          'How would you rate the performance?',
          'What additional features would you like?',
          'How would you rate the documentation?'
        ]
      };
    } else {
      return {
        title: 'Custom Survey',
        description: 'Survey created based on your requirements',
        category: 'General',
        baseQuestions: [
          'Please provide your feedback',
          'Rate your overall experience',
          'What suggestions do you have?',
          'How would you rate the quality?',
          'What improvements would you like?',
          'How likely are you to recommend us?',
          'What is your main concern?',
          'How would you rate the value?',
          'What additional information do you need?',
          'Any other comments?'
        ]
      };
    }
  };

  // Generate questions for the template with specified count
  const generateQuestionsForTemplate = (template: any, count: number) => {
    const questions = [];
    const questionTypes = ['rating', 'yesNo', 'shortAnswer', 'paragraph', 'multipleChoice', 'dropdown'];
    
    for (let i = 0; i < count && i < template.baseQuestions.length; i++) {
      const questionText = template.baseQuestions[i];
      const questionType = getQuestionTypeForText(questionText, questionTypes);
      const isRequired = Math.random() > 0.3; // 70% chance of being required
      
      const question: any = {
        text: questionText,
        type: questionType,
        required: isRequired
      };

      // Add options for multiple choice and dropdown questions
      if (questionType === 'multipleChoice' || questionType === 'dropdown') {
        question.options = generateOptionsForQuestion(questionText);
      }

      questions.push(question);
    }

    // If user requested more questions than we have templates, generate additional ones
    if (count > template.baseQuestions.length) {
      const additionalCount = count - template.baseQuestions.length;
      for (let i = 0; i < additionalCount; i++) {
        questions.push({
          text: `Additional question ${i + 1} about ${template.category.toLowerCase()}`,
          type: questionTypes[Math.floor(Math.random() * questionTypes.length)],
          required: Math.random() > 0.3
        });
      }
    }

    return questions;
  };

  // Determine appropriate question type based on question text
  const getQuestionTypeForText = (text: string, types: string[]): string => {
    const lowerText = text.toLowerCase();
    
    if (lowerText.includes('rate') || lowerText.includes('rating') || lowerText.includes('satisfied')) {
      return 'rating';
    } else if (lowerText.includes('would you') || lowerText.includes('do you') || lowerText.includes('are you')) {
      return 'yesNo';
    } else if (lowerText.includes('what') || lowerText.includes('which') || lowerText.includes('how')) {
      return Math.random() > 0.5 ? 'shortAnswer' : 'paragraph';
    } else if (lowerText.includes('department') || lowerText.includes('category') || lowerText.includes('type')) {
      return 'dropdown';
    } else {
      return types[Math.floor(Math.random() * types.length)];
    }
  };

  // Generate options for multiple choice and dropdown questions
  const generateOptionsForQuestion = (questionText: string): string[] => {
    const lowerText = questionText.toLowerCase();
    
    if (lowerText.includes('department')) {
      return ['Engineering', 'Marketing', 'Sales', 'HR', 'Finance', 'Operations'];
    } else if (lowerText.includes('satisfaction') || lowerText.includes('rating')) {
      return ['Very Dissatisfied', 'Dissatisfied', 'Neutral', 'Satisfied', 'Very Satisfied'];
    } else if (lowerText.includes('frequency') || lowerText.includes('often')) {
      return ['Never', 'Rarely', 'Sometimes', 'Often', 'Always'];
    } else if (lowerText.includes('importance')) {
      return ['Not Important', 'Slightly Important', 'Moderately Important', 'Very Important', 'Extremely Important'];
    } else {
      return ['Option 1', 'Option 2', 'Option 3', 'Option 4', 'Other'];
    }
  };

  const handleGenerateSurvey = async () => {
    if (!prompt.trim()) {
      Alert.alert('Input Required', 'Please enter a description or use voice input to generate a survey.');
      return;
    }

    await generateSurveyWithAI(prompt);
  };

  const handleSaveSurvey = async () => {
    if (!generatedSurvey) return;

    try {
      setLoadingMessage('Preparing survey for editing...');
      
      // Create survey object
      const survey: Survey = {
        id: generateId(),
        title: generatedSurvey.title,
        description: generatedSurvey.description,
        category: generatedSurvey.category,
        status: 'draft',
        createdBy: user?.id || '',
        createdAt: new Date().toISOString(),
        syncStatus: 'pending',
      };

      // Create questions
      const questions: Question[] = generatedSurvey.questions.map((q, index) => ({
        id: generateId(),
        surveyId: survey.id,
        questionText: q.text,
        questionType: q.type,
        isRequired: q.required,
        order: index + 1,
        options: q.options?.map((option, optIndex) => ({
          id: generateId(),
          text: option,
          order: optIndex + 1
        }))
      }));

      console.log('💾 AI Generated Survey:', survey);
      console.log('💾 AI Generated Questions:', questions);

      // Navigate to CreateSurvey screen with AI-generated data
      (navigation as any).navigate('CreateSurvey', {
        aiGeneratedSurvey: survey,
        aiGeneratedQuestions: questions,
        isFromAI: true
      });

    } catch (error) {
      console.error('Error preparing survey:', error);
      Alert.alert('Error', 'Failed to prepare survey for editing. Please try again.');
    }
  };

  const speakText = (text: string) => {
    Speech.speak(text, {
      language: 'en',
      pitch: 1,
      rate: 0.8,
    });
  };

  return (
    <ScrollView style={styles.container}>
      <LoadingPopup 
        visible={isGenerating} 
        message={loadingMessage}
      />
      
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity 
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <FontAwesomeIcon icon={faArrowLeft as any} size={20} color="#000000" />
        </TouchableOpacity>
        <View style={styles.titleContainer}>
          <Text style={styles.title}>🤖 AI Survey Creator</Text>
          <Text style={styles.subtitle}>Describe your survey and let AI create it for you</Text>
        </View>
      </View>

      {/* Input Section */}
      <View style={styles.inputSection}>
        <Text style={styles.sectionTitle}>Describe Your Survey</Text>
        
        {/* Voice Input */}
        <View style={styles.voiceSection}>
          <TouchableOpacity
            style={[
              styles.voiceButton, 
              isListening && styles.voiceButtonActive,
              !isVoiceAvailable && styles.voiceButtonDisabled
            ]}
            onPress={isListening ? stopListening : startListening}
            disabled={isGenerating || !isVoiceAvailable}
          >
            <Animated.View style={[styles.voiceIconContainer, { transform: [{ scale: pulseAnim }] }]}>
              <FontAwesomeIcon 
                icon={isListening ? faMicrophoneSlash as any : faMicrophone as any} 
                size={24} 
                color={isListening ? "#FF3B30" : (!isVoiceAvailable ? "#C6C6C8" : "#FFFFFF")} 
              />
            </Animated.View>
            <Text style={[
              styles.voiceButtonText,
              !isVoiceAvailable && styles.voiceButtonTextDisabled
            ]}>
              {!isVoiceAvailable ? 'Voice Not Available' : (isListening ? 'Stop Recording' : 'Start Voice Input')}
            </Text>
          </TouchableOpacity>
          
          {!isVoiceAvailable && (
            <View style={styles.voiceUnavailableContainer}>
              <Text style={styles.voiceUnavailableText}>
                💡 Voice input is not available on this device. Please use the text input below to describe your survey.
              </Text>
              <TouchableOpacity
                style={styles.focusTextInputButton}
                onPress={() => textInputRef.current?.focus()}
              >
                <Text style={styles.focusTextInputButtonText}>📝 Focus on Text Input</Text>
              </TouchableOpacity>
            </View>
          )}
          
          {voiceText && (
            <View style={styles.transcriptContainer}>
              <Text style={styles.transcriptLabel}>Voice Input:</Text>
              <Text style={styles.transcriptText}>{voiceText}</Text>
            </View>
          )}
        </View>

        {/* Text Input */}
        <View style={styles.textInputContainer}>
          <TextInput
            ref={textInputRef}
            style={styles.textInput}
            placeholder="Or type your survey description here..."
            value={prompt}
            onChangeText={(text) => {
              console.log('📝 Text input changed to:', text);
              setPrompt(text);
            }}
            multiline
            numberOfLines={4}
            editable={!isGenerating}
          />
        </View>

        {/* Generate Button */}
        <TouchableOpacity
          style={[styles.generateButton, (!prompt.trim() || isGenerating) && styles.generateButtonDisabled]}
          onPress={handleGenerateSurvey}
          disabled={!prompt.trim() || isGenerating}
        >
          <FontAwesomeIcon icon={faMagic as any} size={20} color="#FFFFFF" />
          <Text style={styles.generateButtonText}>
            {isGenerating ? 'Generating...' : 'Generate Survey'}
          </Text>
        </TouchableOpacity>
      </View>

      {/* AI Response */}
      {aiResponse && (
        <View style={styles.responseSection}>
          <Text style={styles.responseTitle}>🤖 AI Response</Text>
          <Text style={styles.responseText}>{aiResponse}</Text>
          <TouchableOpacity
            style={styles.speakButton}
            onPress={() => speakText(aiResponse)}
          >
            <FontAwesomeIcon icon={faPlay as any} size={16} color="#007AFF" />
            <Text style={styles.speakButtonText}>Listen</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Generated Survey Preview */}
      {generatedSurvey && (
        <View style={styles.surveyPreview}>
          <View style={styles.previewHeader}>
            <Text style={styles.previewTitle}>📋 Generated Survey Preview</Text>
            <TouchableOpacity
              style={styles.saveButton}
              onPress={handleSaveSurvey}
            >
              <FontAwesomeIcon icon={faSave as any} size={16} color="#FFFFFF" />
              <Text style={styles.saveButtonText}>Save Survey</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.surveyCard}>
            <Text style={styles.surveyTitle}>{generatedSurvey.title}</Text>
            <Text style={styles.surveyDescription}>{generatedSurvey.description}</Text>
            <Text style={styles.surveyCategory}>Category: {generatedSurvey.category}</Text>
            
            <Text style={styles.questionsTitle}>Questions ({generatedSurvey.questions.length}):</Text>
            {generatedSurvey.questions.map((question, index) => (
              <View key={index} style={styles.questionItem}>
                <Text style={styles.questionText}>
                  {index + 1}. {question.text}
                </Text>
                <Text style={styles.questionType}>
                  Type: {question.type} {question.required ? '(Required)' : '(Optional)'}
                </Text>
                {question.options && (
                  <Text style={styles.questionOptions}>
                    Options: {question.options.join(', ')}
                  </Text>
                )}
              </View>
            ))}
          </View>
        </View>
      )}

      {/* Tips Section */}
      <View style={styles.tipsSection}>
        <Text style={styles.tipsTitle}>💡 Tips for Better Results</Text>
        <Text style={styles.tipText}>• Be specific about your survey goals</Text>
        <Text style={styles.tipText}>• Mention the target audience</Text>
        <Text style={styles.tipText}>• Describe the type of feedback you need</Text>
        <Text style={styles.tipText}>• Use voice input for natural descriptions</Text>
        <Text style={styles.tipText}>• Specify number of questions: "Create 10 questions about customer satisfaction"</Text>
        <Text style={styles.tipText}>• Add custom titles: "Create a survey called 'Customer Feedback 2024'"</Text>
        <Text style={styles.tipText}>• Examples: "Generate 7 questions for employee feedback" or "Make a survey with 15 items about product features"</Text>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F2F2F7',
  },
  header: {
    backgroundColor: '#FF9D00',
    padding: 24,
    paddingTop: 50,
    flexDirection: 'row',
    alignItems: 'center',
  },
  backButton: {
    padding: 8,
    marginRight: 16,
  },
  titleContainer: {
    flex: 1,
    alignItems: 'center',
  },
  title: {
    fontSize: 22, // Reduced from 28 to 22
    fontWeight: 'bold',
    color: '#000000', // Changed from white to black
    marginBottom: 8,
    marginTop: 20, // Move title down by 30%
  },
  subtitle: {
    fontSize: 16,
    color: '#000000', // Changed from white to black
    opacity: 0.9,
    textAlign: 'center',
  },
  inputSection: {
    padding: 20,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#000000',
    marginBottom: 16,
  },
  voiceSection: {
    marginBottom: 20,
  },
  voiceButton: {
    backgroundColor: '#007AFF',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
  },
  voiceButtonActive: {
    backgroundColor: '#FF3B30',
  },
  voiceButtonDisabled: {
    backgroundColor: '#C6C6C8',
  },
  voiceIconContainer: {
    marginRight: 12,
  },
  voiceButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  voiceButtonTextDisabled: {
    color: '#8E8E93',
  },
  voiceUnavailableContainer: {
    marginTop: 8,
    alignItems: 'center',
  },
  voiceUnavailableText: {
    fontSize: 12,
    color: '#8E8E93',
    textAlign: 'center',
    marginBottom: 8,
    fontStyle: 'italic',
  },
  focusTextInputButton: {
    backgroundColor: '#007AFF',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  focusTextInputButtonText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '500',
  },
  transcriptContainer: {
    backgroundColor: '#E3F2FD',
    padding: 12,
    borderRadius: 8,
    marginTop: 8,
  },
  transcriptLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1976D2',
    marginBottom: 4,
  },
  transcriptText: {
    fontSize: 14,
    color: '#333333',
  },
  textInputContainer: {
    marginBottom: 20,
  },
  textInput: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#C6C6C8',
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    minHeight: 100,
    textAlignVertical: 'top',
  },
  generateButton: {
    backgroundColor: '#FF9D00',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
    borderRadius: 12,
  },
  generateButtonDisabled: {
    backgroundColor: '#C6C6C8',
  },
  generateButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  responseSection: {
    backgroundColor: '#FFFFFF',
    margin: 20,
    padding: 16,
    borderRadius: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#007AFF',
  },
  responseTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#000000',
    marginBottom: 8,
  },
  responseText: {
    fontSize: 14,
    color: '#333333',
    lineHeight: 20,
    marginBottom: 12,
  },
  speakButton: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
  },
  speakButtonText: {
    color: '#007AFF',
    fontSize: 14,
    fontWeight: '500',
    marginLeft: 4,
  },
  surveyPreview: {
    margin: 20,
  },
  previewHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  previewTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#000000',
  },
  saveButton: {
    backgroundColor: '#34C759',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
  },
  saveButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 4,
  },
  surveyCard: {
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E5E5EA',
  },
  surveyTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#000000',
    marginBottom: 8,
  },
  surveyDescription: {
    fontSize: 14,
    color: '#666666',
    marginBottom: 8,
  },
  surveyCategory: {
    fontSize: 12,
    color: '#007AFF',
    fontWeight: '500',
    marginBottom: 16,
  },
  questionsTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000000',
    marginBottom: 12,
  },
  questionItem: {
    marginBottom: 12,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F2F2F7',
  },
  questionText: {
    fontSize: 14,
    color: '#000000',
    marginBottom: 4,
  },
  questionType: {
    fontSize: 12,
    color: '#666666',
    fontStyle: 'italic',
  },
  questionOptions: {
    fontSize: 12,
    color: '#007AFF',
    marginTop: 2,
  },
  tipsSection: {
    backgroundColor: '#FFFFFF',
    margin: 20,
    padding: 16,
    borderRadius: 12,
  },
  tipsTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000000',
    marginBottom: 12,
  },
  tipText: {
    fontSize: 14,
    color: '#666666',
    marginBottom: 4,
  },
});

export default AICreateSurveyScreen;
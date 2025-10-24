// Firebase Firestore Service
import { 
  collection, 
  doc, 
  addDoc, 
  updateDoc, 
  setDoc,
  deleteDoc, 
  getDoc, 
  getDocs, 
  query, 
  where, 
  orderBy, 
  onSnapshot,
  writeBatch,
  serverTimestamp,
  enableNetwork,
  disableNetwork
} from 'firebase/firestore';
import { db } from '../config/firebase';
import { Survey, Question, SurveyResponse } from '../types';

export class FirebaseFirestoreService {
  // Helper method to clean question data and remove undefined values
  private cleanQuestionData(question: Question): any {
    const cleaned: any = {
      id: question.id,
      surveyId: question.surveyId,
      questionText: question.questionText,
      questionType: question.questionType,
      isRequired: question.isRequired,
      order: question.order,
    };

    // Only include options if they exist and are not empty
    if (question.options && question.options.length > 0) {
      cleaned.options = question.options.filter(option => 
        option && option.text && option.text.trim() !== ''
      ).map(option => ({
        id: option.id,
        text: option.text.trim(),
        order: option.order
      }));
    }

    // Only include isApproved if it's defined
    if (question.isApproved !== undefined) {
      cleaned.isApproved = question.isApproved;
    }

    // Only include validation if it exists and has valid values
    if (question.validation) {
      const cleanedValidation: any = {};
      if (question.validation.min !== undefined) {
        cleanedValidation.min = question.validation.min;
      }
      if (question.validation.max !== undefined) {
        cleanedValidation.max = question.validation.max;
      }
      if (question.validation.pattern !== undefined) {
        cleanedValidation.pattern = question.validation.pattern;
      }
      if (Object.keys(cleanedValidation).length > 0) {
        cleaned.validation = cleanedValidation;
      }
    }

    return cleaned;
  }

  // Enable/Disable network for offline/online testing
  async enableNetwork(): Promise<void> {
    try {
      await enableNetwork(db);
      console.log('🌐 Firestore: Network enabled');
    } catch (error) {
      console.error('❌ Firestore: Failed to enable network', error);
    }
  }

  async disableNetwork(): Promise<void> {
    try {
      await disableNetwork(db);
      console.log('📱 Firestore: Network disabled (offline mode)');
    } catch (error) {
      console.error('❌ Firestore: Failed to disable network', error);
    }
  }

  // Helper method to clean survey data and remove undefined values
  private cleanSurveyData(survey: Survey): any {
    const cleaned: any = {
      id: survey.id,
      title: survey.title,
      description: survey.description,
      status: survey.status,
      createdBy: survey.createdBy,
      createdAt: survey.createdAt,
      updatedAt: survey.updatedAt,
    };

    // Only include optional fields if they are defined
    if (survey.category !== undefined) {
      cleaned.category = survey.category;
    }
    if (survey.tags && survey.tags.length > 0) {
      cleaned.tags = survey.tags.filter(tag => tag && tag.trim() !== '');
    }
    if (survey.settings !== undefined) {
      cleaned.settings = survey.settings;
    }

    return cleaned;
  }

  // Survey operations
  async saveSurvey(survey: Survey): Promise<string> {
    try {
      console.log('🔥 Firestore: Saving survey...', survey.id);
      const surveyRef = doc(db, 'surveys', survey.id);
      
      // Clean the survey data to remove undefined values
      const cleanedSurvey = this.cleanSurveyData(survey);
      
      await setDoc(surveyRef, {
        ...cleanedSurvey,
        updatedAt: serverTimestamp()
      }, { merge: true });
      console.log('✅ Firestore: Survey saved successfully', survey.id);
      return survey.id;
    } catch (error) {
      console.error('❌ Firestore: Failed to save survey', error);
      throw error;
    }
  }

  async createSurvey(survey: Survey): Promise<string> {
    try {
      console.log('🔥 Firestore: Creating survey...', survey.id);
      const surveyRef = doc(db, 'surveys', survey.id);
      
      // Clean the survey data to remove undefined values
      const cleanedSurvey = this.cleanSurveyData(survey);
      
      await setDoc(surveyRef, {
        ...cleanedSurvey,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      }, { merge: true });
      console.log('✅ Firestore: Survey created successfully', survey.id);
      return survey.id;
    } catch (error) {
      console.error('❌ Firestore: Failed to create survey', error);
      throw error;
    }
  }

  async getSurvey(surveyId: string): Promise<Survey | null> {
    try {
      console.log('🔥 Firestore: Getting survey...', surveyId);
      const surveyRef = doc(db, 'surveys', surveyId);
      const surveySnap = await getDoc(surveyRef);
      
      if (surveySnap.exists()) {
        const survey = { id: surveySnap.id, ...surveySnap.data() } as Survey;
        console.log('✅ Firestore: Survey retrieved successfully', surveyId);
        return survey;
      } else {
        console.log('⚠️ Firestore: Survey not found', surveyId);
        return null;
      }
    } catch (error) {
      console.error('❌ Firestore: Failed to get survey', error);
      throw error;
    }
  }

  async getSurveysByUser(userId: string): Promise<Survey[]> {
    try {
      console.log('🔥 Firestore: Getting surveys for user...', userId);
      const surveysRef = collection(db, 'surveys');
      // Remove orderBy to avoid composite index requirement
      const q = query(surveysRef, where('createdBy', '==', userId));
      const querySnapshot = await getDocs(q);
      
      const surveys: Survey[] = [];
      querySnapshot.forEach((doc) => {
        surveys.push({ id: doc.id, ...doc.data() } as Survey);
      });
      
      // Sort in JavaScript instead of Firestore to avoid index requirement
      surveys.sort((a, b) => {
        const dateA = new Date(a.createdAt || 0);
        const dateB = new Date(b.createdAt || 0);
        return dateB.getTime() - dateA.getTime(); // Descending order
      });
      
      console.log('✅ Firestore: Surveys retrieved successfully', surveys.length);
      return surveys;
    } catch (error) {
      console.error('❌ Firestore: Failed to get surveys', error);
      throw error;
    }
  }

  async deleteSurvey(surveyId: string): Promise<void> {
    try {
      console.log('🔥 Firestore: Deleting survey...', surveyId);
      const surveyRef = doc(db, 'surveys', surveyId);
      await deleteDoc(surveyRef);
      console.log('✅ Firestore: Survey deleted successfully', surveyId);
    } catch (error) {
      console.error('❌ Firestore: Failed to delete survey', error);
      throw error;
    }
  }

  // Question operations
  async saveQuestion(question: Question): Promise<string> {
    try {
      console.log('🔥 Firestore: Saving question...', question.id);
      const questionRef = doc(db, 'questions', question.id);
      
      // Clean the question data to remove undefined values
      const cleanedQuestion = this.cleanQuestionData(question);
      
      await setDoc(questionRef, {
        ...cleanedQuestion,
        updatedAt: serverTimestamp()
      }, { merge: true });
      console.log('✅ Firestore: Question saved successfully', question.id);
      return question.id;
    } catch (error) {
      console.error('❌ Firestore: Failed to save question', error);
      throw error;
    }
  }

  async getQuestionsBySurvey(surveyId: string): Promise<Question[]> {
    try {
      console.log('🔥 Firestore: Getting questions for survey...', surveyId);
      const questionsRef = collection(db, 'questions');
      // Remove orderBy to avoid composite index requirement
      const q = query(questionsRef, where('surveyId', '==', surveyId));
      const querySnapshot = await getDocs(q);
      
      const questions: Question[] = [];
      querySnapshot.forEach((doc) => {
        questions.push({ id: doc.id, ...doc.data() } as Question);
      });
      
      // Sort in JavaScript instead of Firestore to avoid index requirement
      questions.sort((a, b) => (a.order || 0) - (b.order || 0)); // Ascending order
      
      console.log('✅ Firestore: Questions retrieved successfully', questions.length);
      return questions;
    } catch (error) {
      console.error('❌ Firestore: Failed to get questions', error);
      throw error;
    }
  }

  // Response operations
  async saveResponse(response: SurveyResponse): Promise<string> {
    try {
      console.log('🔥 Firestore: Saving response...', response.id);
      const responseRef = doc(db, 'responses', response.id);
      await setDoc(responseRef, {
        ...response,
        updatedAt: serverTimestamp()
      }, { merge: true });
      console.log('✅ Firestore: Response saved successfully', response.id);
      return response.id;
    } catch (error) {
      console.error('❌ Firestore: Failed to save response', error);
      throw error;
    }
  }

  async getResponsesBySurvey(surveyId: string): Promise<SurveyResponse[]> {
    try {
      console.log('🔥 Firestore: Getting responses for survey...', surveyId);
      const responsesRef = collection(db, 'responses');
      // Remove orderBy to avoid composite index requirement
      const q = query(responsesRef, where('surveyId', '==', surveyId));
      const querySnapshot = await getDocs(q);
      
      const responses: SurveyResponse[] = [];
      querySnapshot.forEach((doc) => {
        responses.push({ id: doc.id, ...doc.data() } as SurveyResponse);
      });
      
      // Sort in JavaScript instead of Firestore to avoid index requirement
      responses.sort((a, b) => {
        const dateA = new Date(a.createdAt || 0);
        const dateB = new Date(b.createdAt || 0);
        return dateB.getTime() - dateA.getTime(); // Descending order
      });
      
      console.log('✅ Firestore: Responses retrieved successfully', responses.length);
      return responses;
    } catch (error) {
      console.error('❌ Firestore: Failed to get responses', error);
      throw error;
    }
  }

  // Real-time listeners
  onSurveysChange(userId: string, callback: (surveys: Survey[]) => void) {
    const surveysRef = collection(db, 'surveys');
    // Remove orderBy to avoid composite index requirement
    const q = query(surveysRef, where('createdBy', '==', userId));
    
    return onSnapshot(q, (querySnapshot) => {
      const surveys: Survey[] = [];
      querySnapshot.forEach((doc) => {
        surveys.push({ id: doc.id, ...doc.data() } as Survey);
      });
      
      // Sort in JavaScript instead of Firestore to avoid index requirement
      surveys.sort((a, b) => {
        const dateA = new Date(a.createdAt || 0);
        const dateB = new Date(b.createdAt || 0);
        return dateB.getTime() - dateA.getTime(); // Descending order
      });
      
      callback(surveys);
    });
  }

  onQuestionsChange(surveyId: string, callback: (questions: Question[]) => void) {
    const questionsRef = collection(db, 'questions');
    // Remove orderBy to avoid composite index requirement
    const q = query(questionsRef, where('surveyId', '==', surveyId));
    
    return onSnapshot(q, (querySnapshot) => {
      const questions: Question[] = [];
      querySnapshot.forEach((doc) => {
        questions.push({ id: doc.id, ...doc.data() } as Question);
      });
      
      // Sort in JavaScript instead of Firestore to avoid index requirement
      questions.sort((a, b) => (a.order || 0) - (b.order || 0)); // Ascending order
      
      callback(questions);
    });
  }

  onResponsesChange(surveyId: string, callback: (responses: SurveyResponse[]) => void) {
    const responsesRef = collection(db, 'responses');
    // Remove orderBy to avoid composite index requirement
    const q = query(responsesRef, where('surveyId', '==', surveyId));
    
    return onSnapshot(q, (querySnapshot) => {
      const responses: SurveyResponse[] = [];
      querySnapshot.forEach((doc) => {
        responses.push({ id: doc.id, ...doc.data() } as SurveyResponse);
      });
      
      // Sort in JavaScript instead of Firestore to avoid index requirement
      responses.sort((a, b) => {
        const dateA = new Date(a.createdAt || 0);
        const dateB = new Date(b.createdAt || 0);
        return dateB.getTime() - dateA.getTime(); // Descending order
      });
      
      callback(responses);
    });
  }
}

export default new FirebaseFirestoreService();

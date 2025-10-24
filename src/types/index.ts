// Core Type Definitions for ForumGo_Pro

export type SyncStatus = 'pending' | 'synced' | 'failed';
export type SurveyStatus = 'draft' | 'published' | 'archived';
export type QuestionType = 
  | 'shortAnswer' 
  | 'paragraph' 
  | 'multipleChoice' 
  | 'checkbox' 
  | 'dropdown' 
  | 'rating' 
  | 'yesNo' 
  | 'date' 
  | 'number' 
  | 'image' 
  | 'location';

// User Types
export interface User {
  id: string;
  username: string;
  email: string;
  role?: string;
  organization?: string;
  createdAt: string;
}

// Survey Types
export interface Survey {
  id: string;
  title: string;
  description: string;
  category: string;
  status: SurveyStatus;
  createdBy: string;
  createdAt: string;
  expirationDate?: string;
  targetGroup?: string;
  syncStatus: SyncStatus;
  lastSyncDate?: string;
}

// Question Types
export interface QuestionOption {
  id: string;
  text: string;
  order: number;
}

export interface Question {
  id: string;
  surveyId: string;
  questionText: string;
  questionType: QuestionType;
  options?: QuestionOption[];
  isRequired: boolean;
  isApproved?: boolean;
  order: number;
  validation?: {
    min?: number;
    max?: number;
    pattern?: string;
  };
  conditionalLogic?: {
    dependsOn: string;
    showWhen: string | string[];
  };
}

// Response Types
export interface Answer {
  questionId: string;
  value: string | string[] | number | boolean | null;
  location?: {
    latitude: number;
    longitude: number;
  };
  imageUri?: string;
}

export interface Response {
  id: string;
  surveyId: string;
  respondentId: string;
  answers: Answer[];
  completedAt: string;
  syncStatus: SyncStatus;
  lastSyncDate?: string;
}

// Authentication Types
export interface AuthToken {
  token: string;
  refreshToken?: string;
  expiresAt: string;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterData extends LoginCredentials {
  username: string;
  organization?: string;
}

// Sync Types
export interface SyncQueueItem {
  id: string;
  type: 'survey' | 'response';
  data: Survey | Response;
  attempts: number;
  lastAttempt?: string;
  error?: string;
}

export interface SyncResult {
  success: boolean;
  synced: number;
  failed: number;
  errors?: string[];
}

// Navigation Types
export type RootStackParamList = {
  Splash: undefined;
  Onboarding: undefined;
  Login: undefined;
  Register: undefined;
  Main: undefined;
  CreateSurvey: { surveyId?: string };
  AICreateSurvey: undefined;
  TemplateSelection: undefined;
  EditSurvey: { surveyId: string };
  PreviewSurvey: { surveyId: string };
  TakeSurvey: { surveyId: string };
  SurveyResponses: { surveyId: string; surveyTitle?: string };
  SurveyList: undefined;
  SyncCenter: undefined;
  Analytics: undefined;
  Settings: undefined;
};

export type BottomTabParamList = {
  Home: undefined;
  Surveys: undefined;
  Sync: undefined;
  Profile: undefined;
};

// Context Types
export interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  hasSeenOnboarding: boolean;
  login: (credentials: LoginCredentials) => Promise<void>;
  register: (data: RegisterData) => Promise<void>;
  logout: () => Promise<void>;
  forgotPassword: (email: string) => Promise<void>;
  markOnboardingSeen: () => void;
}

export interface SyncContextType {
  isSyncing: boolean;
  pendingCount: number;
  lastSyncDate?: string;
  syncNow: () => Promise<SyncResult>;
  queueItem: (item: SyncQueueItem) => void;
}

// Analytics Types
export interface AnalyticsData {
  totalSurveys: number;
  totalResponses: number;
  responseRate: number;
  syncSuccessRate: number;
  surveysByCategory: { category: string; count: number }[];
  questionTypeDistribution: { type: QuestionType; count: number }[];
  responseTimeline: { date: string; count: number }[];
}



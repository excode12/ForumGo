// App Constants
import { 
  faEdit, 
  faFileText, 
  faCircle, 
  faCheckSquare, 
  faList, 
  faStar, 
  faCheck, 
  faTimes, 
  faCalendar, 
  faHashtag, 
  faCamera, 
  faMapMarkerAlt 
} from '@fortawesome/free-solid-svg-icons';

export const APP_NAME = 'ForumGo_Pro';
export const APP_VERSION = '1.1.0'; // Updated version

// Storage Keys
export const STORAGE_KEYS = {
  USER_DATA: 'user_data',
  LAST_SYNC: 'last_sync',
  OFFLINE_MODE: 'offline_mode',
};

// Survey Categories
export const SURVEY_CATEGORIES = [
  'Health',
  'Education',
  'Agriculture',
  'Infrastructure',
  'Environment',
  'Social Services',
  'Economic Development',
  'Technology', // Added new category
  'Other',
];

// Question Types with Icons
export const QUESTION_TYPES = [
  { value: 'shortAnswer', label: 'Short Answer', icon: faEdit },
  { value: 'paragraph', label: 'Paragraph', icon: faFileText },
  { value: 'multipleChoice', label: 'Multiple Choice', icon: faCircle },
  { value: 'checkbox', label: 'Checkboxes', icon: faCheckSquare },
  { value: 'dropdown', label: 'Dropdown', icon: faList },
  { value: 'rating', label: 'Rating', icon: faStar },
  { value: 'yesNo', label: 'Yes/No', icon: faCheck },
  { value: 'date', label: 'Date', icon: faCalendar },
  { value: 'number', label: 'Number', icon: faHashtag },
  { value: 'image', label: 'Image Upload', icon: faCamera },
  { value: 'location', label: 'GPS Location', icon: faMapMarkerAlt },
];

// Colors
export const COLORS = {
  primary: '#FF6B35', // Changed from blue to orange
  secondary: '#5856D6',
  success: '#34C759',
  warning: '#FF9500',
  error: '#FF3B30',
  background: '#F2F2F7',
  card: '#FFFFFF',
  text: '#000000',
  textSecondary: '#8E8E93',
  border: '#C6C6C8',
  disabled: '#D1D1D6',
  // Status Colors
  synced: '#34C759',
  pending: '#FF9500',
  failed: '#FF3B30',
};

// Spacing
export const SPACING = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
};

// Typography
export const FONT_SIZES = {
  xs: 12,
  sm: 14,
  md: 16,
  lg: 18,
  xl: 24,
  xxl: 32,
};

// Screen Names
export const SCREENS = {
  SPLASH: 'Splash',
  LOGIN: 'Login',
  REGISTER: 'Register',
  MAIN: 'Main',
  HOME: 'Home',
  CREATE_SURVEY: 'CreateSurvey',
  EDIT_SURVEY: 'EditSurvey',
  PREVIEW_SURVEY: 'PreviewSurvey',
  TAKE_SURVEY: 'TakeSurvey',
  SURVEY_LIST: 'SurveyList',
  SYNC_CENTER: 'SyncCenter',
  ANALYTICS: 'Analytics',
  SETTINGS: 'Settings',
};


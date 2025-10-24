// Home Dashboard Screen
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  RefreshControl,
  Modal,
} from 'react-native';
import Svg, { Path, Circle, Rect, G, Text as SvgText } from 'react-native-svg';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { useAuth } from '../../contexts/AuthContext';
import FirebaseFirestoreService from '../../services/firebaseFirestore';
import EventService from '../../services/eventService';
import { formatDateTime } from '../../utils/helpers';
import FloatingCreateButton from '../../components/common/FloatingCreateButton';
import useNetworkStatus from '../../hooks/useNetworkStatus';
import NetworkStatusIndicator from '../../components/common/NetworkStatusIndicator';
import { FontAwesomeIcon } from '@fortawesome/react-native-fontawesome';
import { 
  faHand,
  faListAlt,
  faSync,
  faChartBar,
  faEdit,
  faWifi,
  faCheck,
  faPlus,
  faStar,
  faPieChart,
  faFolder,
  faBriefcase,
  faGraduationCap,
  faShoppingCart,
  faHeart,
  faLaptop,
  faUsers,
  faFilePen,
  faRobot,
  faWandMagicSparkles,
  faClipboardList
} from '@fortawesome/free-solid-svg-icons';

const HomeScreen: React.FC = () => {
  const navigation = useNavigation();
  const { user } = useAuth();
  const networkStatus = useNetworkStatus(); // Network status detection
  const [stats, setStats] = useState({ 
    totalSurveys: 0, 
    totalResponses: 0, 
    pendingSync: 0,
    publishedSurveys: 0,
    aiCreatedSurveys: 0,
    draftSurveys: 0
  });
  const [isConnected, setIsConnected] = useState(true); // Firebase handles connectivity
  const [refreshing, setRefreshing] = useState(false);
  const [lastSyncDate, setLastSyncDate] = useState<string | null>(null);
  const [isSyncing, setIsSyncing] = useState(false);
  const [pendingCount, setPendingCount] = useState(0); // Add missing pendingCount state
  const [analytics, setAnalytics] = useState({
    surveyTrends: [] as any[],
    surveyAnalysis: [] as any[],
    responseDistribution: [] as any[],
    categoryBreakdown: [] as any[],
    weeklyData: [] as any[]
  });
  const [showCreateMenu, setShowCreateMenu] = useState(false);
  const [lastAnalyticsUpdate, setLastAnalyticsUpdate] = useState<Date | null>(null);
  const [analyticsLoading, setAnalyticsLoading] = useState(false);

  useEffect(() => {
    loadStats();
    
    // Update connection status based on network detection
    setIsConnected(networkStatus.isOnline);

    return () => {
      // Cleanup if needed
    };
  }, [networkStatus.isOnline]);

  // Set up real-time event listeners
  useEffect(() => {
    console.log('🏠 HomeScreen: Setting up real-time event listeners');
    
    const handleDashboardRefresh = () => {
      console.log('🔄 HomeScreen: Dashboard refresh event received');
      loadStats();
    };

    const handleStatsUpdated = () => {
      console.log('📊 HomeScreen: Stats updated event received');
      loadStats();
    };

    const handleAnalyticsUpdate = () => {
      console.log('📈 HomeScreen: Analytics update event received');
      loadAnalytics();
    };

    const handleSurveyTrendsUpdate = (trendsData: any) => {
      console.log('📈 HomeScreen: Survey trends update event received', trendsData);
      // Update only survey trends without full reload
      setAnalytics(prev => ({
        ...prev,
        surveyTrends: trendsData
      }));
    };

    const handleCategoryDataUpdate = (categoryData: any) => {
      console.log('📊 HomeScreen: Category data update event received', categoryData);
      // Update only category breakdown without full reload
      setAnalytics(prev => ({
        ...prev,
        categoryBreakdown: categoryData
      }));
    };

    // Listen for real-time events
    (EventService as any).on((EventService as any).DASHBOARD_REFRESH, handleDashboardRefresh);
    (EventService as any).on((EventService as any).STATS_UPDATED, handleStatsUpdated);
    (EventService as any).on((EventService as any).SURVEY_CREATED, handleAnalyticsUpdate);
    (EventService as any).on((EventService as any).SURVEY_UPDATED, handleAnalyticsUpdate);
    (EventService as any).on((EventService as any).SURVEY_DELETED, handleAnalyticsUpdate);
    (EventService as any).on((EventService as any).SURVEY_PUBLISHED, handleAnalyticsUpdate);
    (EventService as any).on((EventService as any).RESPONSE_CREATED, handleAnalyticsUpdate);
    (EventService as any).on((EventService as any).SYNC_COMPLETED, handleAnalyticsUpdate);
    // Removed ANALYTICS_UPDATED listener to prevent infinite loop
    // (EventService as any).on((EventService as any).ANALYTICS_UPDATED, handleAnalyticsUpdate);
    (EventService as any).on((EventService as any).SURVEY_TRENDS_UPDATED, handleSurveyTrendsUpdate);
    (EventService as any).on((EventService as any).CATEGORY_DATA_UPDATED, handleCategoryDataUpdate);

    // Set up auto-refresh for analytics every 60 seconds (reduced frequency)
    const analyticsInterval = setInterval(() => {
      console.log('🔄 HomeScreen: Auto-refreshing analytics');
      loadAnalytics();
    }, 60000);

    // Cleanup listeners on unmount
    return () => {
      console.log('🏠 HomeScreen: Cleaning up event listeners');
      (EventService as any).off((EventService as any).DASHBOARD_REFRESH, handleDashboardRefresh);
      (EventService as any).off((EventService as any).STATS_UPDATED, handleStatsUpdated);
      (EventService as any).off((EventService as any).SURVEY_CREATED, handleAnalyticsUpdate);
      (EventService as any).off((EventService as any).SURVEY_UPDATED, handleAnalyticsUpdate);
      (EventService as any).off((EventService as any).SURVEY_DELETED, handleAnalyticsUpdate);
      (EventService as any).off((EventService as any).SURVEY_PUBLISHED, handleAnalyticsUpdate);
      (EventService as any).off((EventService as any).RESPONSE_CREATED, handleAnalyticsUpdate);
      (EventService as any).off((EventService as any).SYNC_COMPLETED, handleAnalyticsUpdate);
      // Removed ANALYTICS_UPDATED listener cleanup
      // (EventService as any).off((EventService as any).ANALYTICS_UPDATED, handleAnalyticsUpdate);
      (EventService as any).off((EventService as any).SURVEY_TRENDS_UPDATED, handleSurveyTrendsUpdate);
      (EventService as any).off((EventService as any).CATEGORY_DATA_UPDATED, handleCategoryDataUpdate);
      clearInterval(analyticsInterval);
    };
  }, []);

  // Refresh data when screen comes into focus
  useFocusEffect(
    React.useCallback(() => {
      console.log('🏠 Home screen focused - refreshing data');
      loadStats();
    }, [])
  );

  const loadStats = async () => {
    try {
      if (!user) {
      console.log('❌ No user authenticated, cannot load stats');
      setStats({ 
        totalSurveys: 0, 
        totalResponses: 0, 
        pendingSync: 0,
        publishedSurveys: 0,
        aiCreatedSurveys: 0,
        draftSurveys: 0
      });
      setPendingCount(0);
      return;
      }
      
      console.log('📊 Loading real-time stats from Firebase...');
      
      // Load surveys from Firebase
      const surveys = await FirebaseFirestoreService.getSurveysByUser(user.id);
      console.log(`📋 Loaded ${surveys.length} surveys from Firebase`);
      
      // Calculate total responses
      let totalResponses = 0;
      for (const survey of surveys) {
        try {
          const responses = await FirebaseFirestoreService.getResponsesBySurvey(survey.id);
          totalResponses += responses.length;
        } catch (error) {
          console.error(`Error loading responses for survey ${survey.id}:`, error);
        }
      }
      
      // Calculate detailed stats
      const publishedSurveys = surveys.filter(s => s.status === 'published').length;
      const draftSurveys = surveys.filter(s => s.status === 'draft').length;
      const aiCreatedSurveys = surveys.filter(s => s.createdBy === 'AI').length;
      
      // Update stats
      const newStats = {
        totalSurveys: surveys.length,
        totalResponses: totalResponses,
        pendingSync: 0, // Firebase handles sync automatically
        publishedSurveys,
        aiCreatedSurveys,
        draftSurveys
      };
      
      setStats(newStats);
      setPendingCount(0); // Firebase handles sync automatically, so no pending items
      setIsConnected(true); // Firebase handles connectivity
      
      console.log('✅ Stats updated:', newStats);
      
      // Load analytics data
      await loadAnalytics();
    } catch (error) {
      console.error('Error loading stats:', error);
    }
  };

  const loadAnalytics = async () => {
    // Prevent multiple simultaneous calls
    if (analyticsLoading) {
      console.log('📊 Analytics already loading, skipping...');
      return;
    }
    
    try {
      setAnalyticsLoading(true);
      console.log('📊 Loading real-time analytics...');
      
      // Load real data from Firebase
      if (!user) {
        console.log('❌ No user authenticated, cannot load analytics');
        return;
      }
      
      const surveys = await FirebaseFirestoreService.getSurveysByUser(user.id);
      console.log(`📊 Loaded ${surveys.length} surveys for analytics`);
      
      // Load responses for all surveys
      const responses: any[] = [];
      for (const survey of surveys) {
        try {
          const surveyResponses = await FirebaseFirestoreService.getResponsesBySurvey(survey.id);
          responses.push(...surveyResponses);
        } catch (error) {
          console.error(`Error loading responses for survey ${survey.id}:`, error);
        }
      }
      
      console.log(`📊 Loaded ${responses.length} responses for analytics`);
      
      // Generate real-time survey trends (last 7 days with hourly precision)
      const surveyTrends = generateRealTimeSurveyTrends(surveys, responses);
      
      // Generate survey analysis (published vs AI vs draft)
      const surveyAnalysis = generateSurveyAnalysis(surveys);
      
      // Generate response distribution with real data
      const responseDistribution = generateRealTimeResponseDistribution(responses);
      
      // Generate category breakdown with real data
      const categoryBreakdown = generateRealTimeCategoryBreakdown(surveys);
      
      // Generate weekly data with real trends
      const weeklyData = generateRealTimeWeeklyData(surveys, responses);
      
      setAnalytics({
        surveyTrends,
        surveyAnalysis,
        responseDistribution,
        categoryBreakdown,
        weeklyData
      });
      
      // Debug logging for survey trends
      console.log('📊 Survey Trends Data:', surveyTrends);
      console.log('📊 Survey Trends Length:', surveyTrends.length);
      console.log('📊 Survey Trends Sample:', surveyTrends.slice(0, 2));
      
      setLastAnalyticsUpdate(new Date());
      
      // Don't emit analytics updated event to prevent infinite loop
      // (EventService as any).emitAnalyticsUpdated({
      //   surveyTrends,
      //   responseDistribution,
      //   categoryBreakdown,
      //   weeklyData
      // });
      
      // Emit category data updated event for real-time category chart updates
      (EventService as any).emitCategoryDataUpdated(categoryBreakdown);
      
      console.log('📊 Real-time analytics updated:', { 
        surveyTrends, 
        responseDistribution, 
        categoryBreakdown, 
        weeklyData,
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      console.error('Error loading real-time analytics:', error);
    } finally {
      setAnalyticsLoading(false);
    }
  };

  const generateRealTimeSurveyTrends = (surveys: any[], responses: any[]) => {
    const last7Days = Array.from({ length: 7 }, (_, i) => {
      const date = new Date();
      date.setDate(date.getDate() - i);
      return date.toISOString().split('T')[0];
    }).reverse();

    const trends = last7Days.map(date => {
      // Count surveys created on this date
      const daySurveys = surveys.filter(survey => 
        survey && survey.createdAt && survey.createdAt.startsWith(date)
      );
      const surveyCount = daySurveys.length || 0;
      
      // Count responses submitted on this date
      const dayResponses = responses.filter(response => 
        response && response.submittedAt && response.submittedAt.startsWith(date)
      );
      const responseCount = dayResponses.length || 0;
      
      // Calculate engagement rate (responses per survey)
      const engagementRate = surveyCount > 0 ? Math.round((responseCount / surveyCount) * 100) / 100 : 0;
      
      return {
        date: date.split('-')[2], // Day number
        dayName: new Date(date).toLocaleDateString('en', { weekday: 'short' }),
        surveys: Math.max(0, surveyCount),
        responses: Math.max(0, responseCount),
        engagementRate: engagementRate
      };
    });
    
    console.log('📊 Generated survey trends:', trends);
    return trends;
  };

  const generateSurveyAnalysis = (surveys: any[]) => {
    const last7Days = Array.from({ length: 7 }, (_, i) => {
      const date = new Date();
      date.setDate(date.getDate() - i);
      return date.toISOString().split('T')[0];
    }).reverse();

    const analysis = last7Days.map(date => {
      // Count surveys by type for this date
      const daySurveys = surveys.filter(survey => 
        survey && survey.createdAt && survey.createdAt.startsWith(date)
      );
      
      const published = daySurveys.filter(s => s.status === 'published').length;
      const aiCreated = daySurveys.filter(s => s.createdBy === 'AI').length;
      const draft = daySurveys.filter(s => s.status === 'draft').length;
      
      return {
        date: date.split('-')[2], // Day number
        dayName: new Date(date).toLocaleDateString('en', { weekday: 'short' }),
        published: Math.max(0, published),
        aiCreated: Math.max(0, aiCreated),
        draft: Math.max(0, draft)
      };
    });
    
    console.log('📊 Generated survey analysis:', analysis);
    return analysis;
  };

  const generateRealTimeResponseDistribution = (responses: any[]) => {
    const questionTypes = ['multiple_choice', 'text', 'rating', 'yes_no', 'other'];
    const totalResponses = responses.length;
    
    return questionTypes.map(type => {
      // Count responses for each question type
      const count = responses.filter(response => {
        if (!response.answers) return false;
        return response.answers.some((answer: any) => answer.questionType === type);
      }).length;
      
      const percentage = totalResponses > 0 ? Math.round((count / totalResponses) * 100) : 0;
      
      return {
        category: type.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase()),
        count: Math.max(0, count),
        percentage: Math.max(0, Math.min(100, percentage))
      };
    });
  };

  const generateRealTimeCategoryBreakdown = (surveys: any[]) => {
    const validSurveys = surveys.filter(s => s && s.category);
    const categoryMap: { [key: string]: { count: number; surveys: any[] } } = {};
    
    // Count surveys by category with detailed tracking
    validSurveys.forEach(survey => {
      const category = survey.category || 'General';
      if (!categoryMap[category]) {
        categoryMap[category] = { count: 0, surveys: [] };
      }
      categoryMap[category].count += 1;
      categoryMap[category].surveys.push(survey);
    });
    
    // Get all unique categories
    const categories = Object.keys(categoryMap);
    
    return categories.map(category => {
      const categoryData = categoryMap[category];
      const count = categoryData.count || 0;
      const percentage = validSurveys.length > 0 ? Math.round((count / validSurveys.length) * 100) : 0;
      
      // Calculate additional metrics for real-time insights
      const publishedSurveys = categoryData.surveys.filter(s => s.status === 'published').length;
      const draftSurveys = categoryData.surveys.filter(s => s.status === 'draft').length;
      const totalResponses = categoryData.surveys.reduce((sum, s) => sum + (s.responseCount || 0), 0);
      
      return {
        category,
        count: Math.max(0, count),
        percentage: Math.max(0, Math.min(100, percentage)),
        publishedSurveys,
        draftSurveys,
        totalResponses,
        avgResponsesPerSurvey: count > 0 ? Math.round(totalResponses / count * 10) / 10 : 0
      };
    }).sort((a, b) => b.count - a.count); // Sort by count descending
  };

  const generateRealTimeWeeklyData = (surveys: any[], responses: any[]) => {
    const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    const today = new Date();
    
    return days.map((day, index) => {
      // Calculate the date for this day of the week
      const dayDate = new Date(today);
      dayDate.setDate(today.getDate() - (today.getDay() - index - 1));
      const dateString = dayDate.toISOString().split('T')[0];
      
      // Count surveys created on this day
      const daySurveys = surveys.filter(survey => 
        survey && survey.createdAt && survey.createdAt.startsWith(dateString)
      );
      const surveyCount = daySurveys.length || 0;
      
      // Count responses submitted on this day
      const dayResponses = responses.filter(response => 
        response && response.submittedAt && response.submittedAt.startsWith(dateString)
      );
      const responseCount = dayResponses.length || 0;
      
      return {
        day,
        surveys: Math.max(0, surveyCount),
        responses: Math.max(0, responseCount)
      };
    });
  };

  const generateAreaChartPath = (data: any[]) => {
    if (data.length === 0) return '';
    
    // Filter out invalid data and ensure we have valid numbers
    const validData = data.filter(d => d && typeof d.surveys === 'number' && !isNaN(d.surveys) && d.surveys >= 0);
    if (validData.length === 0) return '';
    
    const maxValue = Math.max(...validData.map(d => d.surveys));
    if (maxValue === 0) return '';
    
    const points = validData.map((point, index) => {
      const x = index * 50 + 30;
      const y = 100 - (point.surveys / maxValue) * 80;
      // Ensure y is a valid number
      const validY = isNaN(y) ? 100 : Math.max(20, Math.min(100, y));
      return `${x},${validY}`;
    }).join(' L');
    
    const firstX = 30;
    const lastX = (validData.length - 1) * 50 + 30;
    
    return `M ${firstX},100 L ${points} L ${lastX},100 Z`;
  };

  const generateSurveyAnalysisPath = (data: any[]) => {
    if (data.length === 0) return '';
    
    const validData = data.filter(d => d && typeof d.published === 'number' && !isNaN(d.published) && d.published >= 0);
    if (validData.length === 0) return '';
    
    const maxValue = Math.max(...validData.map(d => Math.max(d.published, d.aiCreated || 0, d.draft || 0)), 1);
    
    const points = validData.map((point, index) => {
      const x = index * 50 + 30;
      const y = 120 - (point.published / maxValue) * 80;
      const validY = isNaN(y) ? 120 : Math.max(40, Math.min(120, y));
      return `${x},${validY}`;
    }).join(' L');
    
    const firstX = 30;
    const lastX = (validData.length - 1) * 50 + 30;
    
    return `M ${firstX},120 L ${points} L ${lastX},120 Z`;
  };

  const generateAIAnalysisPath = (data: any[]) => {
    if (data.length === 0) return '';
    
    const validData = data.filter(d => d && typeof d.aiCreated === 'number' && !isNaN(d.aiCreated) && d.aiCreated >= 0);
    if (validData.length === 0) return '';
    
    const maxValue = Math.max(...validData.map(d => Math.max(d.published || 0, d.aiCreated, d.draft || 0)), 1);
    
    const points = validData.map((point, index) => {
      const x = index * 50 + 30;
      const y = 120 - (point.aiCreated / maxValue) * 80;
      const validY = isNaN(y) ? 120 : Math.max(40, Math.min(120, y));
      return `${x},${validY}`;
    }).join(' L');
    
    const firstX = 30;
    const lastX = (validData.length - 1) * 50 + 30;
    
    return `M ${firstX},120 L ${points} L ${lastX},120 Z`;
  };

  const generateDraftAnalysisPath = (data: any[]) => {
    if (data.length === 0) return '';
    
    const validData = data.filter(d => d && typeof d.draft === 'number' && !isNaN(d.draft) && d.draft >= 0);
    if (validData.length === 0) return '';
    
    const maxValue = Math.max(...validData.map(d => Math.max(d.published || 0, d.aiCreated || 0, d.draft)), 1);
    
    const points = validData.map((point, index) => {
      const x = index * 50 + 30;
      const y = 120 - (point.draft / maxValue) * 80;
      const validY = isNaN(y) ? 120 : Math.max(40, Math.min(120, y));
      return `${x},${validY}`;
    }).join(' L');
    
    const firstX = 30;
    const lastX = (validData.length - 1) * 50 + 30;
    
    return `M ${firstX},120 L ${points} L ${lastX},120 Z`;
  };

  const generatePieChart = (data: any[]) => {
    if (data.length === 0) return [];
    
    // Filter out invalid data and ensure we have valid numbers
    const validData = data.filter(item => item && typeof item.count === 'number' && !isNaN(item.count) && item.count >= 0);
    if (validData.length === 0) return [];
    
    const total = validData.reduce((sum, item) => sum + item.count, 0);
    if (total === 0) return [];
    
    let currentAngle = 0;
    const radius = 78; // Increased by 50% (52 * 1.5 = 78)
    const centerX = 100; // Centered in viewBox (200/2)
    const centerY = 100; // Centered in viewBox (250/2.5)
    
    return validData.map((item, index) => {
      const percentage = item.count / total;
      const angle = percentage * 360;
      const startAngle = currentAngle;
      const endAngle = currentAngle + angle;
      
      // Ensure all calculations result in valid numbers
      const x1 = centerX + radius * Math.cos((startAngle * Math.PI) / 180);
      const y1 = centerY + radius * Math.sin((startAngle * Math.PI) / 180);
      const x2 = centerX + radius * Math.cos((endAngle * Math.PI) / 180);
      const y2 = centerY + radius * Math.sin((endAngle * Math.PI) / 180);
      
      // Validate coordinates
      const validX1 = isNaN(x1) ? centerX : x1;
      const validY1 = isNaN(y1) ? centerY : y1;
      const validX2 = isNaN(x2) ? centerX : x2;
      const validY2 = isNaN(y2) ? centerY : y2;
      
      const largeArcFlag = angle > 180 ? 1 : 0;
      
      const path = `M ${centerX} ${centerY} L ${validX1} ${validY1} A ${radius} ${radius} 0 ${largeArcFlag} 1 ${validX2} ${validY2} Z`;
      
      // Calculate midpoint angle for label positioning
      const midAngle = startAngle + angle / 2;
      const labelRadius = radius + 30; // Position labels outside the pie
      const labelX = centerX + labelRadius * Math.cos((midAngle * Math.PI) / 180);
      const labelY = centerY + labelRadius * Math.sin((midAngle * Math.PI) / 180);
      
      // Line endpoint on pie edge
      const lineStartX = centerX + radius * Math.cos((midAngle * Math.PI) / 180);
      const lineStartY = centerY + radius * Math.sin((midAngle * Math.PI) / 180);
      
      currentAngle += angle;
      
      return {
        path,
        color: getPieColor(index),
        labelX,
        labelY,
        lineStartX,
        lineStartY,
        category: item.category,
        count: item.count,
        percentage: Math.round(percentage * 100)
      };
    });
  };

  // Generate pie chart for survey status analysis
  const generateSurveyStatusPieChart = () => {
    const publishedCount = stats.publishedSurveys || 0;
    const aiCreatedCount = stats.aiCreatedSurveys || 0;
    const draftCount = stats.draftSurveys || 0;
    
    const total = publishedCount + aiCreatedCount + draftCount;
    if (total === 0) return [];
    
    const data = [
      { count: publishedCount, color: '#34C759' },
      { count: aiCreatedCount, color: '#FF9D00' },
      { count: draftCount, color: '#8E8E93' }
    ].filter(item => item.count > 0);
    
    if (data.length === 0) return [];
    
    let currentAngle = 0;
    const radius = 78; // Increased by 50% (52 * 1.5 = 78)
    const centerX = 100; // Centered in viewBox (200/2)
    const centerY = 100; // Centered in viewBox (250/2.5)
    
    return data.map((item, index) => {
      const percentage = item.count / total;
      const angle = percentage * 360;
      const startAngle = currentAngle;
      const endAngle = currentAngle + angle;
      
      const x1 = centerX + radius * Math.cos((startAngle * Math.PI) / 180);
      const y1 = centerY + radius * Math.sin((startAngle * Math.PI) / 180);
      const x2 = centerX + radius * Math.cos((endAngle * Math.PI) / 180);
      const y2 = centerY + radius * Math.sin((endAngle * Math.PI) / 180);
      
      const largeArcFlag = angle > 180 ? 1 : 0;
      const path = `M ${centerX} ${centerY} L ${x1} ${y1} A ${radius} ${radius} 0 ${largeArcFlag} 1 ${x2} ${y2} Z`;
      
      // Calculate midpoint angle for label positioning
      const midAngle = startAngle + angle / 2;
      const labelRadius = radius + 30; // Position labels outside the pie
      const labelX = centerX + labelRadius * Math.cos((midAngle * Math.PI) / 180);
      const labelY = centerY + labelRadius * Math.sin((midAngle * Math.PI) / 180);
      
      // Line endpoint on pie edge
      const lineStartX = centerX + radius * Math.cos((midAngle * Math.PI) / 180);
      const lineStartY = centerY + radius * Math.sin((midAngle * Math.PI) / 180);
      
      const statusName = item.count === publishedCount ? 'Published' : 
                         item.count === aiCreatedCount ? 'AI Created' : 'Draft';
      
      currentAngle += angle;
      
      return {
        path,
        color: item.color,
        labelX,
        labelY,
        lineStartX,
        lineStartY,
        status: statusName,
        count: item.count,
        percentage: Math.round(percentage * 100)
      };
    });
  };

  const getPieColor = (index: number) => {
    const colors = ['#FF9D00', '#007AFF', '#34C759', '#FF3B30', '#8E8E93'];
    return colors[index % colors.length];
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadStats();
    // Firebase handles sync automatically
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


  return (
    <View style={styles.container}>
      {/* Sticky Header */}
      <View style={styles.stickyHeader}>
        <View style={styles.header}>
        <View>
        <Text style={styles.greeting}>Welcome back,</Text>
        <View style={styles.usernameContainer}>
          <Text style={styles.username}>{user?.username || 'User'}</Text>
          <FontAwesomeIcon icon={faHand as any} size={16} color="#FF6B35" />
        </View>
        </View>
        <View style={[styles.statusBadge, isConnected ? styles.statusOnline : styles.statusOffline]}>
          <Text style={[styles.statusText, isConnected ? styles.statusTextOnline : styles.statusTextOffline]}>
            {isConnected ? '● Online' : '● Offline'}
          </Text>
        </View>
      </View>

      {/* Network Status Indicator */}
      <NetworkStatusIndicator 
        networkStatus={networkStatus} 
        showDetails={true}
      />

      {/* Sync Status */}
      {pendingCount > 0 && (
        <View style={styles.syncAlert}>
          <Text style={styles.syncAlertText}>
            ⏳ {pendingCount} item{pendingCount > 1 ? 's' : ''} pending sync
          </Text>
          {lastSyncDate && (
            <Text style={styles.syncAlertSubtext}>
              Last synced: {formatDateTime(lastSyncDate)}
            </Text>
          )}
        </View>
      )}
      </View>

      {/* Scrollable Content */}
      <ScrollView
        style={styles.scrollContent}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
      {/* Quick Actions */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Quick Actions</Text>
        <View style={styles.quickActionsGrid}>
          <TouchableOpacity
            style={styles.quickActionCard}
            onPress={() => (navigation as any).navigate('Surveys')}
          >
            <FontAwesomeIcon icon={faListAlt as any} size={16} color="#FF9D00" />
            <Text style={styles.quickActionText}> View Surveys</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.quickActionCard}
            onPress={() => (navigation as any).navigate('Sync')}
          >
            <FontAwesomeIcon icon={faSync as any} size={16} color="#FF9D00" />
            <Text style={styles.quickActionText}> Sync Data</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.quickActionCard}
            onPress={() => (navigation as any).navigate('Analytics')}
          >
            <FontAwesomeIcon icon={faChartBar as any} size={16} color="#FF9D00" />
            <Text style={styles.quickActionText}> Analytics</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Stats Cards */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Overview</Text>
        <View style={styles.statsGrid}>
          <TouchableOpacity
            style={styles.statCard}
            onPress={() => (navigation as any).navigate('Surveys')}
          >
            <FontAwesomeIcon icon={faListAlt as any} size={18} color="#FF9D00" />
            <Text style={styles.statValue}>{stats.totalSurveys}</Text>
            <Text style={styles.statLabel}>My Surveys</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.statCard}
            onPress={() => (navigation as any).navigate('Analytics')}
          >
            <FontAwesomeIcon icon={faCheck as any} size={18} color="#FF9D00" />
            <Text style={styles.statValue}>{stats.totalResponses}</Text>
            <Text style={styles.statLabel}>Responses</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.statCard, styles.statCardWarning]}
            onPress={() => (navigation as any).navigate('Sync')}
          >
            <FontAwesomeIcon icon={faSync as any} size={18} color="#FF9D00" />
            <Text style={styles.statValue}>{pendingCount}</Text>
            <Text style={styles.statLabel}>Pending Sync</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Survey Summary Section */}
      <View style={styles.section}>
        <View style={styles.summaryGrid}>
          <View style={styles.summaryCard}>
            <View style={styles.summaryIconContainer}>
              <FontAwesomeIcon icon={faCheck as any} size={18} color="#34C759" />
            </View>
            <View style={styles.summaryContent}>
              <Text style={styles.summaryValue}>{stats.publishedSurveys}</Text>
              <Text style={styles.summaryLabel}>Published Surveys</Text>
              <Text style={styles.summarySubtext}>Live and active</Text>
            </View>
          </View>
          
          <View style={styles.summaryCard}>
            <View style={styles.summaryIconContainer}>
              <FontAwesomeIcon icon={faStar as any} size={18} color="#FF9D00" />
            </View>
            <View style={styles.summaryContent}>
              <Text style={styles.summaryValue}>{stats.aiCreatedSurveys}</Text>
              <Text style={styles.summaryLabel}>AI Created</Text>
              <Text style={styles.summarySubtext}>Generated by AI</Text>
            </View>
          </View>
          
          <View style={styles.summaryCard}>
            <View style={styles.summaryIconContainer}>
              <FontAwesomeIcon icon={faEdit as any} size={18} color="#8E8E93" />
            </View>
            <View style={styles.summaryContent}>
              <Text style={styles.summaryValue}>{stats.draftSurveys}</Text>
              <Text style={styles.summaryLabel}>Draft Surveys</Text>
              <Text style={styles.summarySubtext}>In progress</Text>
            </View>
          </View>
        </View>
      </View>

      {/* Real-time Analytics Charts */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Real-time Analytics</Text>
          {lastAnalyticsUpdate && (
            <Text style={styles.lastUpdateText}>
              Updated: {lastAnalyticsUpdate.toLocaleTimeString()}
            </Text>
          )}
        </View>
        


        {/* Real-time Category Breakdown with Enhanced Visualization */}
        <View style={styles.chartContainer}>
          <View style={styles.chartHeader}>
            <Text style={styles.chartTitle}>🥧 Survey Categories (Live Data)</Text>
            {analyticsLoading && (
              <Text style={styles.loadingIndicator}>🔄</Text>
            )}
          </View>
          
          {/* Enhanced Pie Chart with Real-time Data */}
          <View style={styles.chartWrapper}>
            <Svg height="250" width="100%" viewBox="0 0 200 250">
              {generatePieChart(analytics.categoryBreakdown).map((slice, index) => (
                <G key={index}>
                  {/* Pie slice */}
                  <Path
                    d={slice.path}
                    fill={slice.color}
                    stroke="#FFFFFF"
                    strokeWidth="2"
                  />
                  
                  {/* Pointing line from slice to label */}
                  <Path
                    d={`M ${slice.lineStartX} ${slice.lineStartY} L ${slice.labelX} ${slice.labelY}`}
                    stroke={slice.color}
                    strokeWidth="1.5"
                    fill="none"
                  />
                  
                  {/* External label background */}
                  <Rect
                    x={slice.labelX - 30}
                    y={slice.labelY - 10}
                    width="60"
                    height="20"
                    fill={slice.color}
                    rx="10"
                    opacity="0.9"
                  />
                  
                  {/* External label text */}
                  <SvgText
                    x={slice.labelX}
                    y={slice.labelY + 4}
                    fontSize="9"
                    fill="#FFFFFF"
                    textAnchor="middle"
                    fontWeight="bold"
                  >
                    {slice.category?.substring(0, 8) || 'N/A'}
                  </SvgText>
                  
                  {/* Percentage */}
                  <SvgText
                    x={slice.labelX}
                    y={slice.labelY + 25}
                    fontSize="8"
                    fill={slice.color}
                    textAnchor="middle"
                    fontWeight="bold"
                  >
                    {slice.percentage}%
                  </SvgText>
                </G>
              ))}
              
              {/* Center text */}
              <Circle
                cx="100"
                cy="100"
                r="25"
                fill="#FFFFFF"
                opacity="0.9"
              />
              <SvgText
                x="100"
                y="105"
                fontSize="18"
                fill="#000000"
                textAnchor="middle"
                fontWeight="bold"
              >
                {analytics.categoryBreakdown.reduce((sum, item) => sum + item.count, 0)}
              </SvgText>
            </Svg>
          </View>
          
          {/* Enhanced Legend with Real-time Updates */}
          <View style={styles.pieLegend}>
            {analytics.categoryBreakdown.map((item, index) => (
              <View key={index} style={styles.legendItem}>
                <View style={[styles.legendColor, { backgroundColor: getPieColor(index) }]} />
                <View style={styles.legendContent}>
                  <Text style={styles.legendText}>
                    {item.category}: {item.count} surveys
                  </Text>
                  <Text style={styles.legendPercentage}>
                    {item.percentage}% of total
                  </Text>
                </View>
              </View>
            ))}
          </View>
          
          {/* Real-time Category Summary */}
          <View style={styles.categorySummary}>
            <Text style={styles.summaryText}>
              🏆 Most Popular: {analytics.categoryBreakdown[0]?.category || 'None'} 
              ({analytics.categoryBreakdown[0]?.count || 0} surveys)
            </Text>
            {analytics.categoryBreakdown.length > 1 && (
              <Text style={styles.summarySubtext}>
                📈 {analytics.categoryBreakdown.length} categories active • 
                {analytics.categoryBreakdown[0]?.avgResponsesPerSurvey || 0} avg responses per survey
              </Text>
            )}
          </View>
        </View>

        {/* Survey Status Analysis Pie Chart */}
        <View style={styles.chartContainer}>
          <View style={styles.chartHeader}>
            <Text style={styles.chartTitle}>📊 Survey Status Analysis (Live Data)</Text>
            {analyticsLoading && (
              <Text style={styles.loadingIndicator}>🔄</Text>
            )}
          </View>
          
          {/* Survey Status Pie Chart */}
          <View style={styles.chartWrapper}>
            <Svg height="250" width="100%" viewBox="0 0 200 250">
              {generateSurveyStatusPieChart().map((slice, index) => (
                <G key={index}>
                  {/* Pie slice */}
                  <Path
                    d={slice.path}
                    fill={slice.color}
                    stroke="#FFFFFF"
                    strokeWidth="2"
                  />
                  
                  {/* Pointing line from slice to label */}
                  <Path
                    d={`M ${slice.lineStartX} ${slice.lineStartY} L ${slice.labelX} ${slice.labelY}`}
                    stroke={slice.color}
                    strokeWidth="1.5"
                    fill="none"
                  />
                  
                  {/* External label background */}
                  <Rect
                    x={slice.labelX - 35}
                    y={slice.labelY - 10}
                    width="70"
                    height="20"
                    fill={slice.color}
                    rx="10"
                    opacity="0.9"
                  />
                  
                  {/* External label text */}
                  <SvgText
                    x={slice.labelX}
                    y={slice.labelY + 4}
                    fontSize="9"
                    fill="#FFFFFF"
                    textAnchor="middle"
                    fontWeight="bold"
                  >
                    {slice.status}
                  </SvgText>
                  
                  {/* Count and Percentage */}
                  <SvgText
                    x={slice.labelX}
                    y={slice.labelY + 25}
                    fontSize="8"
                    fill={slice.color}
                    textAnchor="middle"
                    fontWeight="bold"
                  >
                    {slice.count} ({slice.percentage}%)
                  </SvgText>
                </G>
              ))}
              
              {/* Center text */}
              <Circle
                cx="100"
                cy="100"
                r="25"
                fill="#FFFFFF"
                opacity="0.9"
              />
              <SvgText
                x="100"
                y="105"
                fontSize="18"
                fill="#000000"
                textAnchor="middle"
                fontWeight="bold"
              >
                {stats.publishedSurveys + stats.aiCreatedSurveys + stats.draftSurveys}
              </SvgText>
            </Svg>
          </View>
          
          {/* Survey Status Legend */}
          <View style={styles.pieLegend}>
            <View style={styles.legendItem}>
              <View style={[styles.legendColor, { backgroundColor: '#34C759' }]} />
              <View style={styles.legendContent}>
                <Text style={styles.legendText}>
                  Published: {stats.publishedSurveys} surveys
                </Text>
                <Text style={styles.legendPercentage}>
                  {stats.publishedSurveys + stats.aiCreatedSurveys + stats.draftSurveys > 0 
                    ? Math.round((stats.publishedSurveys / (stats.publishedSurveys + stats.aiCreatedSurveys + stats.draftSurveys)) * 100)
                    : 0}% of total
                </Text>
              </View>
            </View>
            
            <View style={styles.legendItem}>
              <View style={[styles.legendColor, { backgroundColor: '#FF9D00' }]} />
              <View style={styles.legendContent}>
                <Text style={styles.legendText}>
                  AI Created: {stats.aiCreatedSurveys} surveys
                </Text>
                <Text style={styles.legendPercentage}>
                  {stats.publishedSurveys + stats.aiCreatedSurveys + stats.draftSurveys > 0 
                    ? Math.round((stats.aiCreatedSurveys / (stats.publishedSurveys + stats.aiCreatedSurveys + stats.draftSurveys)) * 100)
                    : 0}% of total
                </Text>
              </View>
            </View>
            
            <View style={styles.legendItem}>
              <View style={[styles.legendColor, { backgroundColor: '#8E8E93' }]} />
              <View style={styles.legendContent}>
                <Text style={styles.legendText}>
                  Draft: {stats.draftSurveys} surveys
                </Text>
                <Text style={styles.legendPercentage}>
                  {stats.publishedSurveys + stats.aiCreatedSurveys + stats.draftSurveys > 0 
                    ? Math.round((stats.draftSurveys / (stats.publishedSurveys + stats.aiCreatedSurveys + stats.draftSurveys)) * 100)
                    : 0}% of total
                </Text>
              </View>
            </View>
          </View>
          
          {/* Survey Status Summary */}
          <View style={styles.categorySummary}>
            <Text style={styles.summaryText}>
              🎯 Status Overview: {stats.publishedSurveys} Published • {stats.aiCreatedSurveys} AI Created • {stats.draftSurveys} Draft
            </Text>
            <Text style={styles.summarySubtext}>
              📈 Real-time status distribution • {stats.aiCreatedSurveys > 0 ? 'AI-powered surveys active' : 'Traditional surveys only'}
            </Text>
          </View>
        </View>
      </View>

      {/* Features */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Features</Text>
        
        <TouchableOpacity
          style={styles.featureCard}
          onPress={() => (navigation as any).navigate('Surveys')}
        >
          <FontAwesomeIcon icon={faEdit as any} size={24} color="#FF9D00" />
          <View style={styles.featureContent}>
            <Text style={styles.featureTitle}>Manage Surveys</Text>
            <Text style={styles.featureDescription}>View, edit, and organize your surveys</Text>
          </View>
          <Text style={styles.featureArrow}>›</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.featureCard}
          onPress={() => (navigation as any).navigate('Sync')}
        >
          <FontAwesomeIcon icon={faWifi as any} size={24} color="#FF9D00" />
          <View style={styles.featureContent}>
            <Text style={styles.featureTitle}>Sync Center</Text>
            <Text style={styles.featureDescription}>Manage offline data synchronization</Text>
          </View>
          <Text style={styles.featureArrow}>›</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.featureCard}
          onPress={() => (navigation as any).navigate('Analytics')}
        >
          <FontAwesomeIcon icon={faChartBar as any} size={24} color="#FF9D00" />
          <View style={styles.featureContent}>
            <Text style={styles.featureTitle}>Analytics</Text>
            <Text style={styles.featureDescription}>View insights and statistics</Text>
          </View>
          <Text style={styles.featureArrow}>›</Text>
        </TouchableOpacity>
      </View>

      </ScrollView>

      {/* Floating Create Survey Button - Fixed Position */}
      <FloatingCreateButton
        onPress={() => setShowCreateMenu(true)}
        icon={faEdit as any}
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
              <FontAwesomeIcon icon={faClipboardList as any} size={20} color="#FF9D00" />
              <Text style={styles.menuItemText}>Create Survey</Text>
            </TouchableOpacity>
            
            <TouchableOpacity
              style={styles.menuItem}
              onPress={handleCreateWithAI}
            >
              <FontAwesomeIcon icon={faWandMagicSparkles as any} size={20} color="#FF9D00" />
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
  stickyHeader: {
    backgroundColor: '#F2F2F7',
    zIndex: 1000,
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  scrollContent: {
    flex: 1,
  },
  header: {
    backgroundColor: '#FF6B35', // Updated to use new primary color
    padding: 20,
    paddingTop: 60,
    paddingBottom: 30,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  greeting: {
    fontSize: 16,
    color: '#000000',
    opacity: 0.9,
  },
  usernameContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },
  username: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#000000',
    marginRight: 8,
  },
  handIcon: {
    color: '#000000',
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  statusOnline: {
    backgroundColor: '#FFFFFF',
  },
  statusOffline: {
    backgroundColor: 'rgba(255, 59, 48, 0.2)',
  },
  statusText: {
    fontSize: 12,
    color: '#FFFFFF',
    fontWeight: '600',
  },
  statusTextOnline: {
    fontSize: 12,
    color: '#000000',
    fontWeight: '600',
  },
  statusTextOffline: {
    fontSize: 12,
    color: '#FFFFFF',
    fontWeight: '600',
  },
  syncAlert: {
    backgroundColor: '#FFF3CD',
    padding: 16,
    marginHorizontal: 16,
    marginTop: 16,
    borderRadius: 8,
    borderLeftWidth: 4,
    borderLeftColor: '#FF9500',
  },
  syncAlertText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#856404',
  },
  syncAlertSubtext: {
    fontSize: 12,
    color: '#856404',
    marginTop: 4,
  },
  section: {
    marginTop: 24,
    paddingHorizontal: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#000000',
    marginBottom: 16,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  lastUpdateText: {
    fontSize: 12,
    color: '#8E8E93',
    fontStyle: 'italic',
  },
  chartHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  loadingIndicator: {
    fontSize: 16,
  },
  chartSummary: {
    marginTop: 8,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#E5E5E7',
  },
  summaryText: {
    fontSize: 12,
    color: '#8E8E93',
    textAlign: 'center',
  },
  statsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  statCard: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    padding: 8,
    borderRadius: 12,
    alignItems: 'center',
  },
  statCardWarning: {
    borderWidth: 2,
    borderColor: '#FF9500',
  },
  statIcon: {
    fontSize: 24,
    marginBottom: 4,
  },
  statValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#000000',
    marginBottom: 2,
  },
  statLabel: {
    fontSize: 11,
    color: '#8E8E93',
    textAlign: 'center',
  },
  // Survey Summary Styles
  summaryGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  summaryCard: {
    flex: 1,
    backgroundColor: '#000000',
    borderRadius: 12,
    padding: 8,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  summaryIconContainer: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 6,
  },
  summaryContent: {
    alignItems: 'center',
  },
  summaryValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FF9D00',
    marginBottom: 2,
  },
  summaryLabel: {
    fontSize: 10,
    fontWeight: '600',
    color: '#FF9D00',
    marginBottom: 1,
    textAlign: 'center',
  },
  summarySubtext: {
    fontSize: 8,
    color: '#FF9D00',
    textAlign: 'center',
    opacity: 0.8,
  },
  // Enhanced Chart Styles
  chartContainer: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
  },
  chartTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#000000',
    marginBottom: 16,
    textAlign: 'center',
  },
  chartWrapper: {
    backgroundColor: '#F8F9FA',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E5E5E7',
  },
  featureCard: {
    backgroundColor: '#FFFFFF',
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
  },
  featureIcon: {
    fontSize: 32,
    marginRight: 16,
  },
  featureContent: {
    flex: 1,
    marginLeft: 12,
  },
  featureTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000000',
    marginBottom: 4,
  },
  featureDescription: {
    fontSize: 14,
    color: '#8E8E93',
  },
  featureArrow: {
    fontSize: 24,
    color: '#C6C6C8',
  },
  // Quick Actions Grid
  quickActionsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  quickActionCard: {
    backgroundColor: '#FFFFFF',
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
    borderRadius: 12,
    marginHorizontal: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  quickActionIcon: {
    fontSize: 18,
    marginRight: 6,
  },
  quickActionText: {
    fontSize: 10,
    fontWeight: '600',
    color: '#000000',
    textAlign: 'center',
  },
  pieLegend: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    marginTop: 8,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 4,
    marginVertical: 4,
    paddingVertical: 2,
  },
  legendColor: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 8,
  },
  legendContent: {
    flex: 1,
  },
  legendText: {
    fontSize: 12,
    color: '#000000',
    fontWeight: '600',
  },
  legendPercentage: {
    fontSize: 10,
    color: '#8E8E93',
    marginTop: 1,
  },
  categorySummary: {
    marginTop: 12,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#E5E5E7',
  },
  noDataText: {
    fontSize: 12,
    color: '#FF9500',
    textAlign: 'center',
    marginTop: 8,
    fontStyle: 'italic',
  },
  chartHeaderActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  refreshButton: {
    padding: 4,
    borderRadius: 4,
    backgroundColor: '#F2F2F7',
  },
  refreshButtonText: {
    fontSize: 14,
  },
  analysisLegend: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: 12,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#E5E5E7',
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

export default HomeScreen;


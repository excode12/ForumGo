// Template Selection Screen
import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Alert,
  FlatList,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { FontAwesomeIcon } from '@fortawesome/react-native-fontawesome';
import { 
  faArrowLeft, 
  faSearch,
  faCheck,
  faStar,
  faUsers,
  faHeart,
  faBriefcase,
  faGraduationCap,
  faShoppingCart,
  faHome,
  faUtensils,
  faCar,
  faGamepad,
  faMusic,
  faCamera,
  faBook,
  faPlane,
  faDumbbell,
  faLaptop,
  faMobile,
  faShield,
  faLightbulb
} from '@fortawesome/free-solid-svg-icons';

interface SurveyTemplate {
  id: string;
  title: string;
  description: string;
  category: string;
  icon: any;
  questions: number;
  estimatedTime: string;
  isPopular?: boolean;
}

const TemplateSelectionScreen: React.FC = () => {
  const navigation = useNavigation();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedTemplate, setSelectedTemplate] = useState<string | null>(null);

  const categories = [
    { id: 'all', name: 'All Templates', icon: faStar },
    { id: 'business', name: 'Business', icon: faBriefcase },
    { id: 'health', name: 'Health', icon: faHeart },
    { id: 'education', name: 'Education', icon: faGraduationCap },
    { id: 'customer', name: 'Customer', icon: faUsers },
    { id: 'lifestyle', name: 'Lifestyle', icon: faHome },
  ];

  const templates: SurveyTemplate[] = [
    // Business Templates
    {
      id: '1',
      title: 'Customer Satisfaction Survey',
      description: 'Measure customer satisfaction and identify areas for improvement',
      category: 'business',
      icon: faUsers,
      questions: 8,
      estimatedTime: '3-5 min',
      isPopular: true,
    },
    {
      id: '2',
      title: 'Employee Engagement Survey',
      description: 'Assess employee satisfaction and engagement levels',
      category: 'business',
      icon: faBriefcase,
      questions: 12,
      estimatedTime: '5-7 min',
    },
    {
      id: '3',
      title: 'Product Feedback Survey',
      description: 'Gather feedback on products and services',
      category: 'business',
      icon: faStar,
      questions: 6,
      estimatedTime: '2-3 min',
    },
    {
      id: '4',
      title: 'Market Research Survey',
      description: 'Understand market trends and consumer preferences',
      category: 'business',
      icon: faLightbulb,
      questions: 15,
      estimatedTime: '8-10 min',
    },
    {
      id: '5',
      title: 'Event Feedback Survey',
      description: 'Collect feedback after conferences, workshops, or events',
      category: 'business',
      icon: faStar,
      questions: 10,
      estimatedTime: '4-6 min',
    },

    // Health Templates
    {
      id: '6',
      title: 'Health & Wellness Survey',
      description: 'Assess general health and wellness habits',
      category: 'health',
      icon: faHeart,
      questions: 9,
      estimatedTime: '4-5 min',
    },
    {
      id: '7',
      title: 'Mental Health Check-in',
      description: 'Evaluate mental health and stress levels',
      category: 'health',
      icon: faHeart,
      questions: 7,
      estimatedTime: '3-4 min',
    },
    {
      id: '8',
      title: 'Fitness & Exercise Survey',
      description: 'Track fitness habits and exercise preferences',
      category: 'health',
      icon: faDumbbell,
      questions: 8,
      estimatedTime: '3-4 min',
    },
    {
      id: '9',
      title: 'Nutrition & Diet Survey',
      description: 'Assess dietary habits and nutritional preferences',
      category: 'health',
      icon: faUtensils,
      questions: 6,
      estimatedTime: '2-3 min',
    },

    // Education Templates
    {
      id: '10',
      title: 'Course Evaluation Survey',
      description: 'Evaluate course content and teaching effectiveness',
      category: 'education',
      icon: faGraduationCap,
      questions: 10,
      estimatedTime: '4-5 min',
    },
    {
      id: '11',
      title: 'Student Satisfaction Survey',
      description: 'Measure student satisfaction with educational programs',
      category: 'education',
      icon: faBook,
      questions: 8,
      estimatedTime: '3-4 min',
    },
    {
      id: '12',
      title: 'Learning Style Assessment',
      description: 'Identify preferred learning methods and styles',
      category: 'education',
      icon: faLightbulb,
      questions: 12,
      estimatedTime: '5-6 min',
    },

    // Customer Templates
    {
      id: '13',
      title: 'Net Promoter Score (NPS)',
      description: 'Measure customer loyalty and likelihood to recommend',
      category: 'customer',
      icon: faStar,
      questions: 3,
      estimatedTime: '1-2 min',
      isPopular: true,
    },
    {
      id: '14',
      title: 'Customer Experience Survey',
      description: 'Evaluate overall customer experience and touchpoints',
      category: 'customer',
      icon: faUsers,
      questions: 11,
      estimatedTime: '5-6 min',
    },
    {
      id: '15',
      title: 'Support Ticket Feedback',
      description: 'Gather feedback on customer support interactions',
      category: 'customer',
      icon: faShield,
      questions: 7,
      estimatedTime: '3-4 min',
    },

    // Lifestyle Templates
    {
      id: '16',
      title: 'Travel Experience Survey',
      description: 'Evaluate travel experiences and preferences',
      category: 'lifestyle',
      icon: faPlane,
      questions: 9,
      estimatedTime: '4-5 min',
    },
    {
      id: '17',
      title: 'Shopping Habits Survey',
      description: 'Understand shopping preferences and behaviors',
      category: 'lifestyle',
      icon: faShoppingCart,
      questions: 8,
      estimatedTime: '3-4 min',
    },
    {
      id: '18',
      title: 'Entertainment Preferences',
      description: 'Discover entertainment and leisure preferences',
      category: 'lifestyle',
      icon: faGamepad,
      questions: 6,
      estimatedTime: '2-3 min',
    },
    {
      id: '19',
      title: 'Technology Usage Survey',
      description: 'Assess technology adoption and usage patterns',
      category: 'lifestyle',
      icon: faLaptop,
      questions: 10,
      estimatedTime: '4-5 min',
    },
    {
      id: '20',
      title: 'Social Media Habits',
      description: 'Understand social media usage and preferences',
      category: 'lifestyle',
      icon: faMobile,
      questions: 7,
      estimatedTime: '3-4 min',
    },
    {
      id: '21',
      title: 'Hobby & Interest Survey',
      description: 'Explore personal hobbies and interests',
      category: 'lifestyle',
      icon: faCamera,
      questions: 8,
      estimatedTime: '3-4 min',
    },
    {
      id: '22',
      title: 'Music Preferences Survey',
      description: 'Discover music tastes and listening habits',
      category: 'lifestyle',
      icon: faMusic,
      questions: 6,
      estimatedTime: '2-3 min',
    },
    {
      id: '23',
      title: 'Home & Living Survey',
      description: 'Assess home environment and living preferences',
      category: 'lifestyle',
      icon: faHome,
      questions: 9,
      estimatedTime: '4-5 min',
    },
    {
      id: '24',
      title: 'Transportation Survey',
      description: 'Evaluate transportation preferences and usage',
      category: 'lifestyle',
      icon: faCar,
      questions: 7,
      estimatedTime: '3-4 min',
    },
  ];

  const filteredTemplates = templates.filter(template => {
    const matchesSearch = template.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         template.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || template.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const handleTemplateSelect = (template: SurveyTemplate) => {
    setSelectedTemplate(template.id);
  };

  const handleUseTemplate = () => {
    if (!selectedTemplate) {
      Alert.alert('Error', 'Please select a template first');
      return;
    }

    const template = templates.find(t => t.id === selectedTemplate);
    Alert.alert(
      'Template Selected!',
      `You've selected "${template?.title}". This template includes ${template?.questions} questions and takes approximately ${template?.estimatedTime} to complete.`,
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Use Template', 
          onPress: () => {
            // TODO: Navigate to survey creation with template
            console.log('Using template:', template);
            if (navigation.canGoBack()) {
              navigation.goBack();
            } else {
              navigation.navigate('Main');
            }
          }
        }
      ]
    );
  };

  const renderTemplate = ({ item }: { item: SurveyTemplate }) => (
    <TouchableOpacity
      style={[
        styles.templateCard,
        selectedTemplate === item.id && styles.templateCardSelected
      ]}
      onPress={() => handleTemplateSelect(item)}
    >
      <View style={styles.templateHeader}>
        <View style={styles.templateIconContainer}>
          <FontAwesomeIcon icon={item.icon} size={20} color="#FF9D00" />
        </View>
        <View style={styles.templateInfo}>
          <Text style={styles.templateTitle}>{item.title}</Text>
          <Text style={styles.templateDescription}>{item.description}</Text>
        </View>
        {item.isPopular && (
          <View style={styles.popularBadge}>
            <FontAwesomeIcon icon={faStar} size={12} color="#FFFFFF" />
          </View>
        )}
      </View>
      
      <View style={styles.templateFooter}>
        <View style={styles.templateStats}>
          <Text style={styles.templateStat}>
            <FontAwesomeIcon icon={faStar} size={12} color="#8E8E93" /> {item.questions} questions
          </Text>
          <Text style={styles.templateStat}>
            ⏱️ {item.estimatedTime}
          </Text>
        </View>
        {selectedTemplate === item.id && (
          <FontAwesomeIcon icon={faCheck} size={16} color="#34C759" />
        )}
      </View>
    </TouchableOpacity>
  );

  const renderCategory = ({ item }: { item: any }) => (
    <TouchableOpacity
      style={[
        styles.categoryButton,
        selectedCategory === item.id && styles.categoryButtonSelected
      ]}
      onPress={() => setSelectedCategory(item.id)}
    >
      <FontAwesomeIcon 
        icon={item.icon} 
        size={16} 
        color={selectedCategory === item.id ? '#FFFFFF' : '#8E8E93'} 
      />
      <Text style={[
        styles.categoryText,
        selectedCategory === item.id && styles.categoryTextSelected
      ]}>
        {item.name}
      </Text>
    </TouchableOpacity>
  );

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
          <FontAwesomeIcon icon={faArrowLeft} size={20} color="#FFFFFF" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Survey Templates</Text>
        <View style={styles.headerSpacer} />
      </View>

      <ScrollView style={styles.content}>
        {/* Search Bar */}
        <View style={styles.searchContainer}>
          <FontAwesomeIcon icon={faSearch} size={16} color="#8E8E93" style={styles.searchIcon} />
          <TextInput
            style={styles.searchInput}
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholder="Search templates..."
            placeholderTextColor="#8E8E93"
          />
        </View>

        {/* Categories */}
        <View style={styles.categoriesContainer}>
          <FlatList
            data={categories}
            renderItem={renderCategory}
            keyExtractor={(item) => item.id}
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.categoriesList}
          />
        </View>

        {/* Templates */}
        <View style={styles.templatesSection}>
          <Text style={styles.sectionTitle}>
            {selectedCategory === 'all' ? 'All Templates' : categories.find(c => c.id === selectedCategory)?.name}
            {' '}({filteredTemplates.length})
          </Text>
          
          <FlatList
            data={filteredTemplates}
            renderItem={renderTemplate}
            keyExtractor={(item) => item.id}
            scrollEnabled={false}
            showsVerticalScrollIndicator={false}
          />
        </View>
      </ScrollView>

      {/* Use Template Button */}
      {selectedTemplate && (
        <View style={styles.bottomContainer}>
          <TouchableOpacity
            style={styles.useTemplateButton}
            onPress={handleUseTemplate}
          >
            <FontAwesomeIcon icon={faCheck} size={16} color="#FFFFFF" />
            <Text style={styles.useTemplateButtonText}>
              Use Selected Template
            </Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F2F2F7',
  },
  header: {
    backgroundColor: '#FF9D00',
    paddingTop: 60,
    paddingBottom: 20,
    paddingHorizontal: 20,
    flexDirection: 'row',
    alignItems: 'center',
  },
  backButton: {
    padding: 8,
  },
  headerTitle: {
    flex: 1,
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFFFFF',
    textAlign: 'center',
    marginHorizontal: 20,
  },
  headerSpacer: {
    width: 36,
  },
  content: {
    flex: 1,
    padding: 20,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    paddingHorizontal: 12,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    paddingVertical: 12,
    fontSize: 16,
    color: '#000000',
  },
  categoriesContainer: {
    marginBottom: 20,
  },
  categoriesList: {
    paddingHorizontal: 4,
  },
  categoryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    marginRight: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  categoryButtonSelected: {
    backgroundColor: '#FF9D00',
  },
  categoryText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#8E8E93',
    marginLeft: 6,
  },
  categoryTextSelected: {
    color: '#FFFFFF',
  },
  templatesSection: {
    flex: 1,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#000000',
    marginBottom: 16,
  },
  templateCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  templateCardSelected: {
    borderColor: '#34C759',
    backgroundColor: '#F0F9F0',
  },
  templateHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  templateIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#FFF4E6',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  templateInfo: {
    flex: 1,
  },
  templateTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#000000',
    marginBottom: 4,
  },
  templateDescription: {
    fontSize: 14,
    color: '#8E8E93',
    lineHeight: 20,
  },
  popularBadge: {
    backgroundColor: '#FF9D00',
    borderRadius: 12,
    paddingHorizontal: 8,
    paddingVertical: 4,
    flexDirection: 'row',
    alignItems: 'center',
  },
  templateFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  templateStats: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  templateStat: {
    fontSize: 12,
    color: '#8E8E93',
    marginRight: 16,
  },
  bottomContainer: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderTopWidth: 1,
    borderTopColor: '#E5E5EA',
  },
  useTemplateButton: {
    backgroundColor: '#34C759',
    borderRadius: 8,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  useTemplateButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
});

export default TemplateSelectionScreen;

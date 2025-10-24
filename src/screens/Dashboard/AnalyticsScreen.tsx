// Analytics Screen
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  RefreshControl,
} from 'react-native';
import FirebaseFirestoreService from '../../services/firebaseFirestore';
import { Survey, Response } from '../../types';
import { FontAwesomeIcon } from '@fortawesome/react-native-fontawesome';
import { faList, faCheck, faClock, faChartBar } from '@fortawesome/free-solid-svg-icons';

const AnalyticsScreen: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [stats, setStats] = useState({
    totalSurveys: 0,
    totalResponses: 0,
    pendingSync: 0,
  });
  const [categoryData, setCategoryData] = useState<{ category: string; count: number }[]>([]);
  const [statusData, setStatusData] = useState<{ status: string; count: number }[]>([]);

  useEffect(() => {
    loadAnalytics();
  }, []);

  const loadAnalytics = async () => {
    try {
      setLoading(true);

      // Load basic stats
      const statsData = await DatabaseService.getStats();
      setStats(statsData);

      // Load all surveys
      const surveys = await DatabaseService.getAllSurveys();

      // Category distribution
      const categoryMap: { [key: string]: number } = {};
      surveys.forEach((survey) => {
        categoryMap[survey.category] = (categoryMap[survey.category] || 0) + 1;
      });
      const categories = Object.keys(categoryMap).map((category) => ({
        category,
        count: categoryMap[category],
      }));
      setCategoryData(categories);

      // Status distribution
      const statusMap: { [key: string]: number } = {};
      surveys.forEach((survey) => {
        statusMap[survey.status] = (statusMap[survey.status] || 0) + 1;
      });
      const statuses = Object.keys(statusMap).map((status) => ({
        status,
        count: statusMap[status],
      }));
      setStatusData(statuses);
    } catch (error) {
      console.error('Error loading analytics:', error);
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadAnalytics();
    setRefreshing(false);
  };

  const calculateResponseRate = () => {
    if (stats.totalSurveys === 0) return 0;
    return Math.round((stats.totalResponses / stats.totalSurveys) * 100);
  };

  const calculateSyncRate = () => {
    const totalItems = stats.totalSurveys + stats.totalResponses;
    if (totalItems === 0) return 100;
    const synced = totalItems - stats.pendingSync;
    return Math.round((synced / totalItems) * 100);
  };

  if (loading) {
    return (
      <View style={styles.container}>
        <Text style={styles.loadingText}>Loading analytics...</Text>
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
    >
      {/* Overview Stats */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Overview</Text>
        <View style={styles.statsGrid}>
          <View style={styles.statCard}>
            <FontAwesomeIcon icon={faList} size={24} color="#FF9D00" />
            <Text style={styles.statValue}>{stats.totalSurveys}</Text>
            <Text style={styles.statLabel}>Total Surveys</Text>
          </View>

          <View style={styles.statCard}>
            <FontAwesomeIcon icon={faCheck} size={24} color="#34C759" />
            <Text style={styles.statValue}>{stats.totalResponses}</Text>
            <Text style={styles.statLabel}>Total Responses</Text>
          </View>

          <View style={styles.statCard}>
            <FontAwesomeIcon icon={faClock} size={24} color="#FF9500" />
            <Text style={styles.statValue}>{stats.pendingSync}</Text>
            <Text style={styles.statLabel}>Pending Sync</Text>
          </View>
        </View>
      </View>

      {/* Rates */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Performance</Text>
        
        <View style={styles.rateCard}>
          <View style={styles.rateHeader}>
            <Text style={styles.rateTitle}>Response Rate</Text>
            <Text style={styles.rateValue}>{calculateResponseRate()}%</Text>
          </View>
          <View style={styles.progressBar}>
            <View
              style={[styles.progressFill, { width: `${calculateResponseRate()}%` }]}
            />
          </View>
          <Text style={styles.rateDescription}>
            Responses per survey ratio
          </Text>
        </View>

        <View style={styles.rateCard}>
          <View style={styles.rateHeader}>
            <Text style={styles.rateTitle}>Sync Success Rate</Text>
            <Text style={styles.rateValue}>{calculateSyncRate()}%</Text>
          </View>
          <View style={styles.progressBar}>
            <View
              style={[
                styles.progressFill,
                styles.progressFillSuccess,
                { width: `${calculateSyncRate()}%` },
              ]}
            />
          </View>
          <Text style={styles.rateDescription}>
            Successfully synced items
          </Text>
        </View>
      </View>

      {/* Category Distribution */}
      {categoryData.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Surveys by Category</Text>
          <View style={styles.chartCard}>
            {categoryData.map((item, index) => {
              const percentage = Math.round((item.count / stats.totalSurveys) * 100);
              return (
                <View key={index} style={styles.chartRow}>
                  <Text style={styles.chartLabel}>{item.category}</Text>
                  <View style={styles.chartBarContainer}>
                    <View
                      style={[
                        styles.chartBar,
                        { width: `${percentage}%` },
                      ]}
                    />
                  </View>
                  <Text style={styles.chartValue}>{item.count}</Text>
                </View>
              );
            })}
          </View>
        </View>
      )}

      {/* Status Distribution */}
      {statusData.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Survey Status</Text>
          <View style={styles.statusGrid}>
            {statusData.map((item, index) => (
              <View key={index} style={styles.statusCard}>
                <Text style={styles.statusValue}>{item.count}</Text>
                <Text style={styles.statusLabel}>{item.status.toUpperCase()}</Text>
                <Text style={styles.statusPercentage}>
                  {Math.round((item.count / stats.totalSurveys) * 100)}%
                </Text>
              </View>
            ))}
          </View>
        </View>
      )}

      {/* Empty State */}
      {stats.totalSurveys === 0 && (
        <View style={styles.emptyState}>
          <FontAwesomeIcon icon={faChartBar} size={48} color="#8E8E93" />
          <Text style={styles.emptyTitle}>No Data Yet</Text>
          <Text style={styles.emptyText}>
            Create surveys and collect responses to see analytics
          </Text>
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
    textAlign: 'center',
    marginTop: 50,
    fontSize: 16,
    color: '#8E8E93',
  },
  section: {
    padding: 16,
    marginTop: 8,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#000000',
    marginBottom: 16,
  },
  statsGrid: {
    flexDirection: 'row',
    gap: 12,
  },
  statCard: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  statIcon: {
    fontSize: 32,
    marginBottom: 8,
  },
  statValue: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#007AFF',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: '#8E8E93',
    textAlign: 'center',
  },
  rateCard: {
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
  },
  rateHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  rateTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000000',
  },
  rateValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#007AFF',
  },
  progressBar: {
    height: 8,
    backgroundColor: '#E0E0E0',
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: 8,
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#007AFF',
    borderRadius: 4,
  },
  progressFillSuccess: {
    backgroundColor: '#34C759',
  },
  rateDescription: {
    fontSize: 12,
    color: '#8E8E93',
  },
  chartCard: {
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderRadius: 12,
  },
  chartRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  chartLabel: {
    width: 100,
    fontSize: 14,
    color: '#000000',
  },
  chartBarContainer: {
    flex: 1,
    height: 24,
    backgroundColor: '#E0E0E0',
    borderRadius: 4,
    overflow: 'hidden',
    marginHorizontal: 12,
  },
  chartBar: {
    height: '100%',
    backgroundColor: '#007AFF',
  },
  chartValue: {
    width: 30,
    fontSize: 14,
    fontWeight: '600',
    color: '#000000',
    textAlign: 'right',
  },
  statusGrid: {
    flexDirection: 'row',
    gap: 12,
  },
  statusCard: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  statusValue: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#007AFF',
    marginBottom: 8,
  },
  statusLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#000000',
    marginBottom: 4,
  },
  statusPercentage: {
    fontSize: 14,
    color: '#8E8E93',
  },
  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 40,
    marginTop: 60,
  },
  emptyIcon: {
    fontSize: 80,
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#000000',
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 16,
    color: '#8E8E93',
    textAlign: 'center',
  },
});

export default AnalyticsScreen;


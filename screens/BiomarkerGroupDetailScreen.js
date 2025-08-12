import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Dimensions } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import BiomarkerCard from '../components/BiomarkerCard';

const { width } = Dimensions.get('window');

export default function BiomarkerGroupDetailScreen({ route, navigation }) {
  const { categoryName, categoryData } = route.params;
  const [selectedTimeframe, setSelectedTimeframe] = useState('3M');

  // Enhanced biomarker data with historical trends
  const getEnhancedBiomarkerData = (biomarkers) => {
    return biomarkers.map(biomarker => ({
      ...biomarker,
      trend: Math.random() > 0.5 ? 'improving' : 'declining',
      changePercent: Math.round((Math.random() - 0.5) * 20),
      lastUpdated: '2024-01-15',
      previousValues: [
        { date: '2023-10-15', value: biomarker.currentValue - 10 },
        { date: '2023-11-15', value: biomarker.currentValue - 5 },
        { date: '2023-12-15', value: biomarker.currentValue + 2 },
        { date: '2024-01-15', value: biomarker.currentValue }
      ],
      recommendations: [
        `Maintain current ${biomarker.title.toLowerCase()} levels through consistent lifestyle habits`,
        `Consider monitoring ${biomarker.title.toLowerCase()} more frequently`,
        `Discuss results with your healthcare provider`
      ],
      normalRange: `${biomarker.ranges.normal[0]} - ${biomarker.ranges.normal[1]} ${biomarker.unit}`,
      optimalRange: `${biomarker.ranges.optimal[0]} - ${biomarker.ranges.optimal[1]} ${biomarker.unit}`
    }));
  };

  const enhancedBiomarkers = getEnhancedBiomarkerData(categoryData.biomarkers);

  const getStatusFromValue = (value, ranges) => {
    if (value >= ranges.optimal[0] && value <= ranges.optimal[1]) {
      return { status: 'optimal', color: '#27ae60', text: 'Optimal' };
    } else if (value >= ranges.normal[0] && value <= ranges.normal[1]) {
      return { status: 'normal', color: '#f1c40f', text: 'Normal' };
    } else {
      return { status: 'suboptimal', color: '#e74c3c', text: 'Suboptimal' };
    }
  };

  const getCategoryStats = () => {
    const optimal = enhancedBiomarkers.filter(b => 
      getStatusFromValue(b.currentValue, b.ranges).status === 'optimal'
    ).length;
    const normal = enhancedBiomarkers.filter(b => 
      getStatusFromValue(b.currentValue, b.ranges).status === 'normal'
    ).length;
    const suboptimal = enhancedBiomarkers.length - optimal - normal;
    
    return { optimal, normal, suboptimal };
  };

  const categoryStats = getCategoryStats();

  const TrendChart = ({ biomarker }) => {
    const maxValue = Math.max(...biomarker.previousValues.map(v => v.value));
    const minValue = Math.min(...biomarker.previousValues.map(v => v.value));
    const range = maxValue - minValue || 1;

    return (
      <View style={styles.trendChart}>
        <Text style={styles.trendTitle}>3-Month Trend</Text>
        <View style={styles.chartContainer}>
          {biomarker.previousValues.map((point, index) => {
            const height = ((point.value - minValue) / range) * 40 + 10;
            return (
              <View key={index} style={styles.chartPoint}>
                <View 
                  style={[
                    styles.chartBar, 
                    { 
                      height: height,
                      backgroundColor: index === biomarker.previousValues.length - 1 ? '#111111' : '#E5E7EB'
                    }
                  ]} 
                />
                <Text style={styles.chartLabel}>
                  {new Date(point.date).toLocaleDateString('en', { month: 'short' })}
                </Text>
              </View>
            );
          })}
        </View>
      </View>
    );
  };

  const RecommendationCard = ({ recommendations }) => (
    <View style={styles.recommendationCard}>
      <View style={styles.recommendationHeader}>
        <Ionicons name="bulb-outline" size={20} color="#8B5CF6" />
        <Text style={styles.recommendationTitle}>Recommendations</Text>
      </View>
      {recommendations.map((rec, index) => (
        <View key={index} style={styles.recommendationItem}>
          <View style={styles.recommendationDot} />
          <Text style={styles.recommendationText}>{rec}</Text>
        </View>
      ))}
    </View>
  );

  const DetailedBiomarkerCard = ({ biomarker }) => {
    const statusInfo = getStatusFromValue(biomarker.currentValue, biomarker.ranges);
    
    return (
      <View style={styles.detailedCard}>
        {/* Header */}
        <View style={styles.detailedHeader}>
          <View style={styles.detailedTitleContainer}>
            <Text style={styles.detailedTitle}>{biomarker.title}</Text>
            <View style={[styles.statusBadge, { backgroundColor: statusInfo.color }]}>
              <Text style={styles.statusBadgeText}>{statusInfo.text}</Text>
            </View>
          </View>
          
          <View style={styles.trendContainer}>
            <Ionicons 
              name={biomarker.trend === 'improving' ? 'trending-up' : 'trending-down'} 
              size={16} 
              color={biomarker.trend === 'improving' ? '#27ae60' : '#e74c3c'} 
            />
            <Text style={[
              styles.trendText,
              { color: biomarker.trend === 'improving' ? '#27ae60' : '#e74c3c' }
            ]}>
              {biomarker.changePercent > 0 ? '+' : ''}{biomarker.changePercent}%
            </Text>
          </View>
        </View>

        {/* Current Value */}
        <View style={styles.valueSection}>
          <Text style={styles.currentValue}>
            {biomarker.value} {biomarker.unit}
          </Text>
          <Text style={styles.lastUpdated}>
            Last updated: {new Date(biomarker.lastUpdated).toLocaleDateString()}
          </Text>
        </View>

        {/* Ranges */}
        <View style={styles.rangesSection}>
          <View style={styles.rangeItem}>
            <View style={[
              styles.rangeDot, 
              { backgroundColor: statusInfo.status === 'optimal' ? '#27ae60' : 'rgba(39, 174, 96, 0.2)' }
            ]} />
            <Text style={styles.rangeLabel}>Optimal: </Text>
            <Text style={styles.rangeValue}>{biomarker.optimalRange}</Text>
          </View>
          <View style={styles.rangeItem}>
            <View style={[
              styles.rangeDot, 
              { backgroundColor: statusInfo.status === 'normal' ? '#f1c40f' : 'rgba(241, 196, 15, 0.2)' }
            ]} />
            <Text style={styles.rangeLabel}>Normal: </Text>
            <Text style={styles.rangeValue}>{biomarker.normalRange}</Text>
          </View>
          <View style={styles.rangeItem}>
            <View style={[
              styles.rangeDot, 
              { backgroundColor: statusInfo.status === 'suboptimal' ? '#e74c3c' : 'rgba(231, 76, 60, 0.2)' }
            ]} />
            <Text style={styles.rangeLabel}>Suboptimal: </Text>
            <Text style={styles.rangeValue}>Below normal range</Text>
          </View>
        </View>

        {/* Trend Chart */}
        <TrendChart biomarker={biomarker} />

        {/* Recommendations */}
        <RecommendationCard recommendations={biomarker.recommendations} />
      </View>
    );
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity 
          style={styles.backButton} 
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="chevron-back" size={24} color="#111111" />
        </TouchableOpacity>
        <View style={styles.headerContent}>
          <Text style={styles.title}>{categoryName}</Text>
          <Text style={styles.subtitle}>{categoryData.description}</Text>
        </View>
        <View style={styles.placeholder} />
      </View>

      {/* Category Overview */}
      <View style={styles.overviewCard}>
        <Text style={styles.overviewTitle}>Category Overview</Text>
        <View style={styles.statsRow}>
          <View style={styles.statItem}>
            <View style={[styles.statDot, { backgroundColor: '#27ae60' }]} />
            <Text style={styles.statNumber}>{categoryStats.optimal}</Text>
            <Text style={styles.statLabel}>Optimal</Text>
          </View>
          <View style={styles.statItem}>
            <View style={[styles.statDot, { backgroundColor: '#f1c40f' }]} />
            <Text style={styles.statNumber}>{categoryStats.normal}</Text>
            <Text style={styles.statLabel}>Normal</Text>
          </View>
          <View style={styles.statItem}>
            <View style={[styles.statDot, { backgroundColor: '#e74c3c' }]} />
            <Text style={styles.statNumber}>{categoryStats.suboptimal}</Text>
            <Text style={styles.statLabel}>Suboptimal</Text>
          </View>
        </View>
      </View>

      {/* Timeframe Selector */}
      <View style={styles.timeframeSelector}>
        {['1M', '3M', '6M', '1Y'].map((timeframe) => (
          <TouchableOpacity
            key={timeframe}
            style={[
              styles.timeframeButton,
              selectedTimeframe === timeframe && styles.timeframeButtonActive
            ]}
            onPress={() => setSelectedTimeframe(timeframe)}
          >
            <Text style={[
              styles.timeframeText,
              selectedTimeframe === timeframe && styles.timeframeTextActive
            ]}>
              {timeframe}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Detailed Biomarkers */}
      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {enhancedBiomarkers.map((biomarker) => (
          <DetailedBiomarkerCard key={biomarker.id} biomarker={biomarker} />
        ))}
        
        <View style={styles.emptySpace} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 16,
    backgroundColor: 'white',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 2,
  },
  backButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#f0f0f0',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerContent: {
    flex: 1,
    alignItems: 'center',
    paddingHorizontal: 16,
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1a1a1a',
    fontFamily: 'Inter-Bold',
  },
  subtitle: {
    fontSize: 12,
    color: '#666',
    fontFamily: 'Inter-Regular',
    textAlign: 'center',
    marginTop: 2,
  },
  placeholder: {
    width: 32,
  },
  overviewCard: {
    backgroundColor: 'white',
    marginHorizontal: 16,
    marginTop: 8,
    borderRadius: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 4,
  },
  overviewTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1a1a1a',
    fontFamily: 'Inter-SemiBold',
    marginBottom: 12,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  statItem: {
    alignItems: 'center',
  },
  statDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginBottom: 8,
  },
  statNumber: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#111111',
    fontFamily: 'Inter-Bold',
  },
  statLabel: {
    fontSize: 12,
    color: '#666',
    fontFamily: 'Inter-Regular',
  },
  timeframeSelector: {
    flexDirection: 'row',
    backgroundColor: 'white',
    marginHorizontal: 16,
    marginTop: 8,
    borderRadius: 12,
    padding: 4,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 4,
  },
  timeframeButton: {
    flex: 1,
    paddingVertical: 8,
    alignItems: 'center',
    borderRadius: 8,
  },
  timeframeButtonActive: {
    backgroundColor: '#111111',
  },
  timeframeText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#666',
    fontFamily: 'Inter-Medium',
  },
  timeframeTextActive: {
    color: 'white',
    fontWeight: '600',
    fontFamily: 'Inter-SemiBold',
  },
  content: {
    flex: 1,
    paddingTop: 8,
  },
  detailedCard: {
    backgroundColor: 'white',
    marginHorizontal: 16,
    marginVertical: 8,
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 4,
  },
  detailedHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  detailedTitleContainer: {
    flex: 1,
  },
  detailedTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1a1a1a',
    fontFamily: 'Inter-Bold',
    marginBottom: 8,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    alignSelf: 'flex-start',
  },
  statusBadgeText: {
    fontSize: 12,
    fontWeight: '600',
    color: 'white',
    fontFamily: 'Inter-SemiBold',
  },
  trendContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  trendText: {
    fontSize: 14,
    fontWeight: '600',
    fontFamily: 'Inter-SemiBold',
    marginLeft: 4,
  },
  valueSection: {
    marginBottom: 16,
  },
  currentValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#111111',
    fontFamily: 'Inter-Bold',
  },
  lastUpdated: {
    fontSize: 12,
    color: '#999',
    fontFamily: 'Inter-Regular',
    marginTop: 4,
  },
  rangesSection: {
    marginBottom: 20,
  },
  rangeItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  rangeDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 8,
  },
  rangeLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: '#666',
    fontFamily: 'Inter-Medium',
  },
  rangeValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#111111',
    fontFamily: 'Inter-SemiBold',
  },
  trendChart: {
    marginBottom: 20,
  },
  trendTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1a1a1a',
    fontFamily: 'Inter-SemiBold',
    marginBottom: 12,
  },
  chartContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    height: 60,
    paddingHorizontal: 8,
  },
  chartPoint: {
    alignItems: 'center',
    flex: 1,
  },
  chartBar: {
    width: 12,
    borderRadius: 6,
    marginBottom: 8,
  },
  chartLabel: {
    fontSize: 10,
    color: '#999',
    fontFamily: 'Inter-Regular',
  },
  recommendationCard: {
    backgroundColor: '#F8F9FF',
    borderRadius: 12,
    padding: 16,
    borderLeftWidth: 4,
    borderLeftColor: '#8B5CF6',
  },
  recommendationHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  recommendationTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1a1a1a',
    fontFamily: 'Inter-SemiBold',
    marginLeft: 8,
  },
  recommendationItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  recommendationDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#8B5CF6',
    marginTop: 6,
    marginRight: 8,
  },
  recommendationText: {
    fontSize: 13,
    color: '#4B5563',
    fontFamily: 'Inter-Regular',
    lineHeight: 18,
    flex: 1,
  },
  emptySpace: {
    height: 20,
  },
});

import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ActivityIndicator, ScrollView, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import HabitHeatmap from '../components/HabitHeatmap';
import HabitMonthCard from '../components/HabitMonthCard';
import MonthCompletionHeatmap from '../components/MonthCompletionHeatmap';
import ProgressInsights from '../components/ProgressInsights';
import { loadHabitTemplates, getHabitsDataForMonth } from '../utils/storage';
import { generateHeatmapData, getMonthStats } from '../utils/habitAnalytics';
import { generateProgressInsights } from '../utils/progressAI';

export default function ProgressScreen() {
  const navigation = useNavigation();
  const [loading, setLoading] = useState(true);
  const [currentDate, setCurrentDate] = useState(new Date());
  const [habits, setHabits] = useState([]);
  const [heatmapData, setHeatmapData] = useState([]);
  const [monthStats, setMonthStats] = useState({});
  const [viewMode, setViewMode] = useState('heatmap'); // 'heatmap', 'cards', or 'completion'
  const [monthHabitsData, setMonthHabitsData] = useState({});
  const [showInsights, setShowInsights] = useState(false);
  const [insights, setInsights] = useState(null);
  const [generatingInsights, setGeneratingInsights] = useState(false);

  useEffect(() => {
    loadProgressData();
  }, [currentDate]);

  const loadProgressData = async () => {
    try {
      setLoading(true);
      
      const year = currentDate.getFullYear();
      const month = currentDate.getMonth();
      
      // Load habit templates and month data
      const [habitTemplates, monthHabitsData] = await Promise.all([
        loadHabitTemplates(),
        getHabitsDataForMonth(year, month),
      ]);
      
      // Generate heatmap data
      const heatmap = generateHeatmapData(year, month, habitTemplates, monthHabitsData);
      const stats = getMonthStats(heatmap);
      
      setHabits(habitTemplates);
      setHeatmapData(heatmap);
      setMonthStats(stats);
      setMonthHabitsData(monthHabitsData);
    } catch (error) {
      console.error('Error loading progress data:', error);
    } finally {
      setLoading(false);
    }
  };

  const goToPreviousMonth = () => {
    const newDate = new Date(currentDate);
    newDate.setMonth(newDate.getMonth() - 1);
    setCurrentDate(newDate);
  };

  const goToNextMonth = () => {
    const today = new Date();
    const newDate = new Date(currentDate);
    newDate.setMonth(newDate.getMonth() + 1);
    
    // Don't go beyond current month
    if (newDate <= today) {
      setCurrentDate(newDate);
    }
  };

  const goToCurrentMonth = () => {
    setCurrentDate(new Date());
  };

  const canGoToNextMonth = () => {
    const today = new Date();
    const nextMonth = new Date(currentDate);
    nextMonth.setMonth(nextMonth.getMonth() + 1);
    return nextMonth <= today;
  };

  const handleDayPress = (habit, day) => {
    // Optional: Add day detail modal or navigation
    console.log('Day pressed:', habit.title, day.date?.toDateString?.() || day.dateString, day.status || day.isCompleted);
  };

  const getHabitCompletionData = (habitId) => {
    const habitData = {};
    Object.keys(monthHabitsData).forEach(dateString => {
      const dayHabits = monthHabitsData[dateString];
      const habit = dayHabits.find(h => h.id === habitId);
      if (habit) {
        habitData[dateString] = { completed: habit.completed };
      }
    });
    return habitData;
  };

  const toggleViewMode = () => {
    if (viewMode === 'heatmap') {
      setViewMode('completion');
    } else if (viewMode === 'completion') {
      setViewMode('cards');
    } else {
      setViewMode('heatmap');
    }
  };

  const handleCompletionDayPress = (dayData) => {
    console.log('Day pressed:', dayData.dateString, 'Completion:', dayData.completionPercentage + '%');
  };

  const handleGenerateInsights = async () => {
    if (habits.length === 0) {
      Alert.alert('No Data', 'Add some habits and track them for a few days to generate insights!');
      return;
    }

    if (Object.keys(monthHabitsData).length === 0) {
      Alert.alert('No Data', 'No habit tracking data found for this month. Start tracking your habits to generate insights!');
      return;
    }

    try {
      setGeneratingInsights(true);
      
      const generatedInsights = await generateProgressInsights(habits, monthHabitsData, currentDate);
      setInsights(generatedInsights);
      setShowInsights(true);
      
    } catch (error) {
      console.error('Error generating insights:', error);
      Alert.alert(
        'Analysis Error', 
        error.message || 'Failed to generate insights. Please try again later.',
        [{ text: 'OK' }]
      );
    } finally {
      setGeneratingInsights(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#007AFF" />
        <Text style={styles.loadingText}>Loading progress...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <Text style={styles.title}>Progress</Text>
          
          <View style={styles.headerControls}>
            <TouchableOpacity 
              onPress={handleGenerateInsights} 
              style={[styles.insightsButton, generatingInsights && styles.insightsButtonDisabled]}
              disabled={generatingInsights}
            >
              {generatingInsights ? (
                <ActivityIndicator size={16} color="#007AFF" />
              ) : (
                <Ionicons name="analytics" size={18} color="#007AFF" />
              )}
              <Text style={styles.insightsButtonText}>
                {generatingInsights ? 'Analyzing...' : 'Insights'}
              </Text>
            </TouchableOpacity>
            
            <TouchableOpacity onPress={toggleViewMode} style={styles.viewToggle}>
              <Ionicons 
                name={
                  viewMode === 'heatmap' ? 'grid-outline' : 
                  viewMode === 'completion' ? 'calendar' : 
                  'calendar-outline'
                } 
                size={20} 
                color="#007AFF" 
              />
            </TouchableOpacity>
            
            <View style={styles.navigation}>
              <TouchableOpacity onPress={goToPreviousMonth} style={styles.navButton}>
                <Ionicons name="chevron-back" size={20} color="#007AFF" />
              </TouchableOpacity>
              
              <TouchableOpacity onPress={goToCurrentMonth} style={styles.currentButton}>
                <Text style={styles.currentButtonText}>Current</Text>
              </TouchableOpacity>
              
              <TouchableOpacity 
                onPress={goToNextMonth} 
                style={[styles.navButton, !canGoToNextMonth() && styles.navButtonDisabled]}
                disabled={!canGoToNextMonth()}
              >
                <Ionicons 
                  name="chevron-forward" 
                  size={20} 
                  color={canGoToNextMonth() ? "#007AFF" : "#ccc"} 
                />
              </TouchableOpacity>
            </View>
          </View>
        </View>

        <View style={styles.statsContainer}>
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>{monthStats.completionRate}%</Text>
            <Text style={styles.statLabel}>Completion Rate</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>{monthStats.streakDays}</Text>
            <Text style={styles.statLabel}>Streak Days</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>{monthStats.completedDays}</Text>
            <Text style={styles.statLabel}>Completed</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>{monthStats.missedDays}</Text>
            <Text style={styles.statLabel}>Missed</Text>
          </View>
        </View>
      </View>
      
      {/* Diagnostic Report Cards */}
      <TouchableOpacity 
        style={styles.diagnosticCard}
        onPress={() => navigation.navigate('DiagnosticReport')}
        activeOpacity={0.7}
      >
        <View style={styles.diagnosticContent}>
          <View style={styles.diagnosticLeft}>
            <Ionicons name="medical" size={24} color="#e74c3c" />
            <View style={styles.diagnosticText}>
              <Text style={styles.diagnosticTitle}>Diagnostic Report</Text>
              <Text style={styles.diagnosticSubtitle}>View biomarker results & trends</Text>
            </View>
          </View>
          <Ionicons name="chevron-forward" size={20} color="#666" />
        </View>
      </TouchableOpacity>

      <TouchableOpacity 
        style={styles.diagnosticCard}
        onPress={() => navigation.navigate('DiagnosticReportGrouped')}
        activeOpacity={0.7}
      >
        <View style={styles.diagnosticContent}>
          <View style={styles.diagnosticLeft}>
            <Ionicons name="analytics" size={24} color="#8B5CF6" />
            <View style={styles.diagnosticText}>
              <Text style={styles.diagnosticTitle}>Diagnostic Report (Grouped)</Text>
              <Text style={styles.diagnosticSubtitle}>Category-based biomarker view</Text>
            </View>
          </View>
          <Ionicons name="chevron-forward" size={20} color="#666" />
        </View>
      </TouchableOpacity>
      
      {viewMode === 'heatmap' ? (
        <HabitHeatmap
          heatmapData={heatmapData}
          month={currentDate.getMonth()}
          year={currentDate.getFullYear()}
          onDayPress={handleDayPress}
        />
      ) : viewMode === 'completion' ? (
        <ScrollView style={styles.completionContainer} showsVerticalScrollIndicator={false}>
          <MonthCompletionHeatmap
            year={currentDate.getFullYear()}
            month={currentDate.getMonth()}
            habitsData={monthHabitsData}
            habitTemplates={habits}
            onDayPress={handleCompletionDayPress}
          />
        </ScrollView>
      ) : (
        <ScrollView style={styles.cardsContainer} showsVerticalScrollIndicator={false}>
          {habits.map((habit) => (
            <HabitMonthCard
              key={habit.id}
              habit={habit}
              year={currentDate.getFullYear()}
              month={currentDate.getMonth()}
              completionData={getHabitCompletionData(habit.id)}
              onDayPress={handleDayPress}
            />
          ))}
          
          {habits.length === 0 && (
            <View style={styles.emptyContainer}>
              <Ionicons name="calendar-outline" size={48} color="#ccc" />
              <Text style={styles.emptyText}>No habits found</Text>
              <Text style={styles.emptySubtext}>Add some habits to see your monthly progress!</Text>
            </View>
          )}
        </ScrollView>
      )}
      
      {/* Progress Insights Modal */}
      {showInsights && insights && (
        <ProgressInsights
          insights={insights}
          onClose={() => setShowInsights(false)}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  header: {
    backgroundColor: 'white',
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 16,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 2,
  },
  headerTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#1a1a1a',
    fontFamily: 'Inter-Bold',
  },
  headerControls: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  insightsButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: '#f0f9ff',
    borderRadius: 20,
    marginRight: 12,
  },
  insightsButtonDisabled: {
    opacity: 0.6,
  },
  insightsButtonText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#007AFF',
    marginLeft: 4,
    fontFamily: 'Inter-SemiBold',
  },
  viewToggle: {
    padding: 8,
    borderRadius: 20,
    backgroundColor: '#f0f9ff',
    marginRight: 12,
  },
  navigation: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  navButton: {
    padding: 8,
    borderRadius: 20,
    backgroundColor: '#f0f9ff',
  },
  navButtonDisabled: {
    backgroundColor: '#f5f5f5',
  },
  currentButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: '#111111',
    borderRadius: 12,
    marginHorizontal: 8,
  },
  currentButtonText: {
    color: 'white',
    fontWeight: '600',
    fontSize: 12,
    fontFamily: 'Inter-SemiBold',
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  statItem: {
    alignItems: 'center',
    flex: 1,
  },
  statNumber: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1a1a1a',
    fontFamily: 'Inter-Bold',
  },
  statLabel: {
    fontSize: 11,
    color: '#666',
    marginTop: 2,
    fontFamily: 'Inter-Medium',
  },
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#f8f9fa',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#666',
    fontFamily: 'Inter-Medium',
  },
  cardsContainer: {
    flex: 1,
    paddingVertical: 8,
  },
  completionContainer: {
    flex: 1,
    paddingVertical: 8,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 40,
    marginTop: 60,
  },
  emptyText: {
    fontSize: 18,
    color: '#999',
    marginTop: 16,
    fontFamily: 'Inter-Medium',
  },
  emptySubtext: {
    fontSize: 14,
    color: '#ccc',
    textAlign: 'center',
    marginTop: 8,
    fontFamily: 'Inter-Regular',
  },
  diagnosticCard: {
    backgroundColor: 'white',
    marginHorizontal: 16,
    marginVertical: 8,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 3,
  },
  diagnosticContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
  },
  diagnosticLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  diagnosticText: {
    marginLeft: 12,
  },
  diagnosticTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1a1a1a',
    fontFamily: 'Inter-SemiBold',
  },
  diagnosticSubtitle: {
    fontSize: 12,
    color: '#666',
    marginTop: 2,
    fontFamily: 'Inter-Regular',
  },
});

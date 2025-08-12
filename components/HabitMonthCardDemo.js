import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import HabitMonthCard from './HabitMonthCard';
import { loadHabitTemplates, getHabitsDataForMonth } from '../utils/storage';

export default function HabitMonthCardDemo() {
  const [habits, setHabits] = useState([]);
  const [currentDate, setCurrentDate] = useState(new Date());
  const [habitsData, setHabitsData] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, [currentDate]);

  const loadData = async () => {
    try {
      setLoading(true);
      const year = currentDate.getFullYear();
      const month = currentDate.getMonth();
      
      const [habitTemplates, monthData] = await Promise.all([
        loadHabitTemplates(),
        getHabitsDataForMonth(year, month),
      ]);
      
      setHabits(habitTemplates);
      setHabitsData(monthData);
    } catch (error) {
      console.error('Error loading data:', error);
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

  const canGoToNextMonth = () => {
    const today = new Date();
    const nextMonth = new Date(currentDate);
    nextMonth.setMonth(nextMonth.getMonth() + 1);
    return nextMonth <= today;
  };

  const handleDayPress = (habit, dayData) => {
    console.log('Day pressed:', habit.title, dayData.dateString, dayData.isCompleted);
    // Here you could navigate to a detail view or toggle completion
  };

  const getHabitCompletionData = (habitId) => {
    const habitData = {};
    Object.keys(habitsData).forEach(dateString => {
      const dayHabits = habitsData[dateString];
      const habit = dayHabits.find(h => h.id === habitId);
      if (habit) {
        habitData[dateString] = { completed: habit.completed };
      }
    });
    return habitData;
  };

  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>Loading habits...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header with month navigation */}
      <View style={styles.header}>
        <View style={styles.navigation}>
          <TouchableOpacity onPress={goToPreviousMonth} style={styles.navButton}>
            <Ionicons name="chevron-back" size={24} color="#007AFF" />
          </TouchableOpacity>
          
          <Text style={styles.monthTitle}>
            {monthNames[currentDate.getMonth()]} {currentDate.getFullYear()}
          </Text>
          
          <TouchableOpacity 
            onPress={goToNextMonth} 
            style={[styles.navButton, !canGoToNextMonth() && styles.navButtonDisabled]}
            disabled={!canGoToNextMonth()}
          >
            <Ionicons 
              name="chevron-forward" 
              size={24} 
              color={canGoToNextMonth() ? "#007AFF" : "#ccc"} 
            />
          </TouchableOpacity>
        </View>
      </View>

      {/* Habit Month Cards */}
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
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
    paddingVertical: 16,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 2,
  },
  navigation: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  navButton: {
    padding: 8,
    borderRadius: 20,
    backgroundColor: '#f0f9ff',
  },
  navButtonDisabled: {
    backgroundColor: '#f5f5f5',
  },
  monthTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1a1a1a',
    fontFamily: 'Inter-Bold',
  },
  scrollView: {
    flex: 1,
    paddingVertical: 16,
  },
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#f8f9fa',
  },
  loadingText: {
    fontSize: 16,
    color: '#666',
    fontFamily: 'Inter-Medium',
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
});

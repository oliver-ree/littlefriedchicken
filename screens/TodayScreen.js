import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import HabitCard from '../components/HabitCard';
import DayCarousel from '../components/DayCarousel';
import { loadHabitsForDate, updateHabitForDate, addHabitTemplateAndUpdateToday, deleteHabitCompletely } from '../utils/storage';

export default function TodayScreen({ navigation }) {
  const [habits, setHabits] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString());

  // Load habits when component mounts or date changes
  useEffect(() => {
    loadHabitsFromStorage();
  }, [selectedDate]);

  const loadHabitsFromStorage = async () => {
    try {
      setLoading(true);
      const loadedHabits = await loadHabitsForDate(selectedDate);
      setHabits(loadedHabits);
    } catch (error) {
      console.error('Error loading habits:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDateChange = (newDate) => {
    setSelectedDate(newDate);
  };

  const handleToggleHabit = async (habitId, isCompleted) => {
    try {
      const updatedHabits = await updateHabitForDate(selectedDate, habitId, { completed: isCompleted });
      setHabits(updatedHabits);
    } catch (error) {
      console.error('Error toggling habit:', error);
    }
  };

  const handleSwipeComplete = async (habitId) => {
    try {
      const updatedHabits = await updateHabitForDate(selectedDate, habitId, { completed: true });
      setHabits(updatedHabits);
    } catch (error) {
      console.error('Error completing habit:', error);
    }
  };

  const handleAddHabit = async (newHabit) => {
    try {
      // Add to templates and update today's habits to include the new one
      const updatedHabits = await addHabitTemplateAndUpdateToday(newHabit);
      
      // Check if we're currently viewing today
      const today = new Date();
      const selected = new Date(selectedDate);
      const isViewingToday = selected.toDateString() === today.toDateString();
      
      if (isViewingToday) {
        // Update the state directly with the updated habits for today
        setHabits(updatedHabits);
      } else {
        // If viewing a different date, reload from storage to get fresh data
        loadHabitsFromStorage();
      }
    } catch (error) {
      console.error('Error adding habit:', error);
      // Fallback: reload from storage if there's an error
      loadHabitsFromStorage();
    }
  };

  const handleDeleteHabit = (habitId, habitTitle) => {
    Alert.alert(
      "Delete Habit",
      `Are you sure you want to delete "${habitTitle}"?\n\nThis will remove it from all past, present, and future dates.`,
      [
        {
          text: "Cancel",
          style: "cancel"
        },
        {
          text: "Delete",
          style: "destructive",
          onPress: () => confirmDeleteHabit(habitId, habitTitle)
        }
      ]
    );
  };

  const confirmDeleteHabit = (habitId, habitTitle) => {
    Alert.alert(
      "Final Confirmation",
      `This will permanently delete "${habitTitle}" and all its history.\n\nThis action cannot be undone.`,
      [
        {
          text: "Cancel",
          style: "cancel"
        },
        {
          text: "Yes, Delete Forever",
          style: "destructive",
          onPress: () => performDeleteHabit(habitId)
        }
      ]
    );
  };

  const performDeleteHabit = async (habitId) => {
    try {
      await deleteHabitCompletely(habitId);
      
      // Reload habits to reflect the deletion
      loadHabitsFromStorage();
      
      Alert.alert(
        "Habit Deleted",
        "The habit has been permanently removed.",
        [{ text: "OK" }]
      );
    } catch (error) {
      console.error('Error deleting habit:', error);
      Alert.alert(
        "Delete Failed",
        "There was an error deleting the habit. Please try again.",
        [{ text: "OK" }]
      );
    }
  };

  const navigateToAddHabit = () => {
    navigation.navigate('AddHabit', { onSave: handleAddHabit });
  };

  const completedCount = habits.filter(habit => habit.completed).length;
  const totalCount = habits.length;

  // Show loading screen while habits are being loaded
  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#007AFF" />
        <Text style={styles.loadingText}>Loading your habits...</Text>
      </View>
    );
  }

  const formatHeaderTitle = () => {
    const selected = new Date(selectedDate);
    const today = new Date();
    
    if (selected.toDateString() === today.toDateString()) {
      return "Today's Habits";
    } else {
      return selected.toLocaleDateString('en-US', { 
        weekday: 'long', 
        month: 'long', 
        day: 'numeric' 
      }) + " Habits";
    }
  };

  return (
    <View style={styles.container}>
      <DayCarousel 
        selectedDate={selectedDate} 
        onDateChange={handleDateChange} 
      />
      
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.header}>
          <Text style={styles.title}>{formatHeaderTitle()}</Text>
          
          <View style={styles.progressContainer}>
            <Text style={styles.progressText}>
              {completedCount} of {totalCount} completed
            </Text>
            <View style={styles.progressBar}>
              <View 
                style={[
                  styles.progressFill, 
                  { width: `${totalCount > 0 ? (completedCount / totalCount) * 100 : 0}%` }
                ]} 
              />
            </View>
          </View>
        </View>
        
        <View style={styles.habitsContainer}>
          {habits.map((habit) => (
            <HabitCard
              key={habit.id}
              title={habit.title}
              emoji={habit.emoji}
              isCompleted={habit.completed}
              onToggle={(isCompleted) => handleToggleHabit(habit.id, isCompleted)}
              onSwipeComplete={() => handleSwipeComplete(habit.id)}
              onDelete={() => handleDeleteHabit(habit.id, habit.title)}
            />
          ))}
        </View>
      </ScrollView>

      {/* Floating Action Button */}
      <TouchableOpacity 
        style={styles.addButton}
        onPress={navigateToAddHabit}
        activeOpacity={0.8}
      >
        <Ionicons name="add" size={24} color="white" />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  scrollContent: {
    paddingBottom: 80, // Space for floating button
  },
  header: {
    backgroundColor: 'white',
    padding: 20,
    paddingTop: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 2,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#1a1a1a',
    fontFamily: 'Inter-Bold',
  },
  date: {
    fontSize: 16,
    color: '#666',
    marginTop: 4,
    fontFamily: 'Inter-Regular',
  },
  progressContainer: {
    marginTop: 16,
  },
  progressText: {
    fontSize: 14,
    color: '#666',
    marginBottom: 8,
    fontFamily: 'Inter-Medium',
  },
  progressBar: {
    height: 6,
    backgroundColor: '#e0e0e0',
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#4CAF50',
    borderRadius: 3,
  },
  habitsContainer: {
    paddingBottom: 20,
  },
  addButton: {
    position: 'absolute',
    bottom: 30,
    right: 20,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#111111',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 8,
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
});

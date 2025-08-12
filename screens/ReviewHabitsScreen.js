import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { addMultipleHabitsToToday } from '../utils/storage';

export default function ReviewHabitsScreen({ navigation, route }) {
  const { generatedHabits, originalVision } = route.params;
  const [selectedHabits, setSelectedHabits] = useState(
    generatedHabits.map(habit => ({ ...habit, selected: true }))
  );

  const toggleHabitSelection = (habitId) => {
    setSelectedHabits(prev =>
      prev.map(habit =>
        habit.id === habitId
          ? { ...habit, selected: !habit.selected }
          : habit
      )
    );
  };

  const saveSelectedHabits = async () => {
    const habitsToSave = selectedHabits.filter(habit => habit.selected);
    
    if (habitsToSave.length === 0) {
      Alert.alert('No habits selected', 'Please select at least one habit to continue.');
      return;
    }

    try {
      await addMultipleHabitsToToday(habitsToSave);
      Alert.alert(
        'Success!', 
        `Added ${habitsToSave.length} habits to your tracker.`,
        [
          {
            text: 'Start Tracking',
            onPress: () => navigation.navigate('Today'),
          },
        ]
      );
    } catch (error) {
      Alert.alert('Error', 'Failed to save habits. Please try again.');
      console.error('Error saving habits:', error);
    }
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity 
          onPress={() => navigation.goBack()}
          style={styles.backButton}
        >
          <Ionicons name="arrow-back" size={24} color="#111111" />
        </TouchableOpacity>
        <Text style={styles.title}>Review Your Habits</Text>
      </View>

      <View style={styles.content}>
        <View style={styles.visionContainer}>
          <Text style={styles.visionLabel}>Your Vision:</Text>
          <Text style={styles.visionText}>"{originalVision}"</Text>
        </View>

        <Text style={styles.subtitle}>
          AI generated these habits to help you achieve your vision. Select the ones you want to track:
        </Text>

        <View style={styles.habitsList}>
          {selectedHabits.map((habit) => (
            <TouchableOpacity
              key={habit.id}
              style={[
                styles.habitCard,
                habit.selected && styles.habitCardSelected,
              ]}
              onPress={() => toggleHabitSelection(habit.id)}
            >
              <View style={styles.habitContent}>
                <Text style={styles.habitEmoji}>{habit.emoji}</Text>
                <Text style={styles.habitTitle}>{habit.title}</Text>
                <View style={[
                  styles.checkbox,
                  habit.selected && styles.checkboxSelected
                ]}>
                  {habit.selected && (
                    <Ionicons name="checkmark" size={16} color="white" />
                  )}
                </View>
              </View>
              <Text style={styles.habitCategory}>{habit.category}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <TouchableOpacity
          style={styles.saveButton}
          onPress={saveSelectedHabits}
        >
          <Ionicons name="checkmark-circle" size={20} color="white" />
          <Text style={styles.saveButtonText}>
            Start Tracking ({selectedHabits.filter(h => h.selected).length} habits)
          </Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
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
    backgroundColor: 'white',
    paddingTop: 50,
    paddingBottom: 16,
    paddingHorizontal: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 3,
  },
  backButton: {
    marginRight: 16,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#111111',
    fontFamily: 'Inter-Bold',
  },
  content: {
    padding: 20,
  },
  visionContainer: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    marginBottom: 24,
    borderLeftWidth: 4,
    borderLeftColor: '#111111',
  },
  visionLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
    marginBottom: 8,
    fontFamily: 'Inter-SemiBold',
  },
  visionText: {
    fontSize: 16,
    color: '#111111',
    fontStyle: 'italic',
    fontFamily: 'Inter-Regular',
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
    marginBottom: 24,
    lineHeight: 24,
    fontFamily: 'Inter-Regular',
  },
  habitsList: {
    marginBottom: 32,
  },
  habitCard: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 2,
    borderColor: '#e0e0e0',
  },
  habitCardSelected: {
    borderColor: '#111111',
    backgroundColor: '#f8f9fa',
  },
  habitContent: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  habitEmoji: {
    fontSize: 24,
    marginRight: 12,
  },
  habitTitle: {
    flex: 1,
    fontSize: 16,
    fontWeight: '600',
    color: '#111111',
    fontFamily: 'Inter-SemiBold',
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#ddd',
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxSelected: {
    backgroundColor: '#111111',
    borderColor: '#111111',
  },
  habitCategory: {
    fontSize: 12,
    color: '#666',
    textTransform: 'capitalize',
    fontFamily: 'Inter-Regular',
  },
  saveButton: {
    backgroundColor: '#111111',
    borderRadius: 12,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
    fontFamily: 'Inter-SemiBold',
  },
});

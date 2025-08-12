import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  RefreshControl,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { loadNutritionForDate, getNutritionTotalsForDate, deleteNutritionEntry } from '../utils/nutritionStorage';
import { getDailyNutritionGoals, calculateNutritionPercentages } from '../utils/nutritionAI';
import { generateNutritionHealthTips } from '../utils/nutritionHealthAI';
import NutritionHealthTips from '../components/NutritionHealthTips';

const FoodLogScreen = () => {
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [nutritionEntries, setNutritionEntries] = useState([]);
  const [dailyTotals, setDailyTotals] = useState(null);
  const [dailyPercentages, setDailyPercentages] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [dailyGoals] = useState(getDailyNutritionGoals());
  const [healthTips, setHealthTips] = useState(null);
  const [isGeneratingTips, setIsGeneratingTips] = useState(false);

  useFocusEffect(
    React.useCallback(() => {
      loadData();
    }, [selectedDate])
  );

  const loadData = async () => {
    setIsLoading(true);
    try {
      const entries = await loadNutritionForDate(selectedDate);
      const totals = await getNutritionTotalsForDate(selectedDate);
      const percentages = calculateNutritionPercentages(totals, dailyGoals);
      
      setNutritionEntries(entries);
      setDailyTotals(totals);
      setDailyPercentages(percentages);
      
      // Clear health tips when date changes
      setHealthTips(null);
    } catch (error) {
      console.error('Error loading nutrition data:', error);
      Alert.alert('Error', 'Failed to load nutrition data.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleGenerateHealthTips = async () => {
    try {
      setIsGeneratingTips(true);
      
      const tips = await generateNutritionHealthTips(
        nutritionEntries, 
        dailyTotals, 
        dailyPercentages, 
        dailyGoals, 
        selectedDate
      );
      
      setHealthTips(tips);
    } catch (error) {
      console.error('Error generating health tips:', error);
      Alert.alert(
        'Analysis Error', 
        error.message || 'Failed to generate health tips. Please try again later.',
        [{ text: 'OK' }]
      );
    } finally {
      setIsGeneratingTips(false);
    }
  };

  const formatDate = (date) => {
    return date.toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const formatTime = (timestamp) => {
    return new Date(timestamp).toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    });
  };

  const changeDate = (days) => {
    const newDate = new Date(selectedDate);
    newDate.setDate(newDate.getDate() + days);
    setSelectedDate(newDate);
  };

  const goToToday = () => {
    setSelectedDate(new Date());
  };

  const handleDeleteEntry = async (entryId, foodName) => {
    Alert.alert(
      'Delete Entry',
      `Remove "${foodName}" from your food log?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteNutritionEntry(selectedDate, entryId);
              loadData(); // Refresh data
              Alert.alert('Deleted', 'Food entry has been removed.');
            } catch (error) {
              console.error('Error deleting entry:', error);
              Alert.alert('Error', 'Failed to delete entry.');
            }
          },
        },
      ]
    );
  };

  const NutritionSummaryCard = () => {
    if (!dailyTotals || dailyTotals.count === 0) {
      return (
        <View style={styles.summaryCard}>
          <Text style={styles.summaryTitle}>Daily Summary</Text>
          <Text style={styles.noDataText}>No food entries for this day</Text>
        </View>
      );
    }

    return (
      <View style={styles.summaryCard}>
        <Text style={styles.summaryTitle}>Daily Summary</Text>
        <Text style={styles.summarySubtitle}>{dailyTotals.count} food entries</Text>
        
        <View style={styles.macroGrid}>
          <View style={styles.macroItem}>
            <Text style={styles.macroValue}>{dailyTotals.calories}</Text>
            <Text style={styles.macroLabel}>Calories</Text>
            <Text style={[styles.macroPercent, { color: getPercentColor(dailyPercentages?.calories) }]}>
              {dailyPercentages?.calories || 0}%
            </Text>
          </View>
          <View style={styles.macroItem}>
            <Text style={styles.macroValue}>{dailyTotals.protein}g</Text>
            <Text style={styles.macroLabel}>Protein</Text>
            <Text style={[styles.macroPercent, { color: getPercentColor(dailyPercentages?.protein) }]}>
              {dailyPercentages?.protein || 0}%
            </Text>
          </View>
          <View style={styles.macroItem}>
            <Text style={styles.macroValue}>{dailyTotals.carbs}g</Text>
            <Text style={styles.macroLabel}>Carbs</Text>
            <Text style={[styles.macroPercent, { color: getPercentColor(dailyPercentages?.carbs) }]}>
              {dailyPercentages?.carbs || 0}%
            </Text>
          </View>
          <View style={styles.macroItem}>
            <Text style={styles.macroValue}>{dailyTotals.fat}g</Text>
            <Text style={styles.macroLabel}>Fat</Text>
            <Text style={[styles.macroPercent, { color: getPercentColor(dailyPercentages?.fat) }]}>
              {dailyPercentages?.fat || 0}%
            </Text>
          </View>
        </View>
      </View>
    );
  };

  const getPercentColor = (percentage) => {
    if (percentage <= 50) return '#e74c3c';
    if (percentage <= 85) return '#f39c12';
    if (percentage <= 100) return '#27ae60';
    return '#e67e22';
  };

  const FoodEntryCard = ({ entry }) => (
    <View style={styles.entryCard}>
      <View style={styles.entryHeader}>
        <View style={styles.entryInfo}>
          <Text style={styles.entryName}>{entry.name}</Text>
          <Text style={styles.entryTime}>{formatTime(entry.timestamp)}</Text>
          <Text style={styles.entryServing}>{entry.serving_size}</Text>
        </View>
        <TouchableOpacity
          style={styles.deleteButton}
          onPress={() => handleDeleteEntry(entry.id, entry.name)}
        >
          <Ionicons name="trash-outline" size={20} color="#e74c3c" />
        </TouchableOpacity>
      </View>
      
      <View style={styles.nutritionGrid}>
        <View style={styles.nutritionItem}>
          <Text style={styles.nutritionValue}>{entry.calories}</Text>
          <Text style={styles.nutritionLabel}>cal</Text>
        </View>
        <View style={styles.nutritionItem}>
          <Text style={styles.nutritionValue}>{entry.protein}g</Text>
          <Text style={styles.nutritionLabel}>protein</Text>
        </View>
        <View style={styles.nutritionItem}>
          <Text style={styles.nutritionValue}>{entry.carbs}g</Text>
          <Text style={styles.nutritionLabel}>carbs</Text>
        </View>
        <View style={styles.nutritionItem}>
          <Text style={styles.nutritionValue}>{entry.fat}g</Text>
          <Text style={styles.nutritionLabel}>fat</Text>
        </View>
      </View>
      
      {entry.notes && (
        <Text style={styles.entryNotes}>{entry.notes}</Text>
      )}
      
      {entry.improvement_tip && (
        <View style={styles.improvementTipContainer}>
          <Ionicons name="bulb" size={12} color="#f39c12" />
          <Text style={styles.improvementTipText}>{entry.improvement_tip}</Text>
        </View>
      )}
    </View>
  );

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Food Log</Text>
        <Text style={styles.subtitle}>Track your daily nutrition</Text>
      </View>

      {/* Date Navigation */}
      <View style={styles.dateNavigation}>
        <TouchableOpacity style={styles.dateButton} onPress={() => changeDate(-1)}>
          <Ionicons name="chevron-back" size={24} color="#111111" />
        </TouchableOpacity>
        
        <TouchableOpacity style={styles.dateDisplay} onPress={goToToday}>
          <Text style={styles.dateText}>{formatDate(selectedDate)}</Text>
          {selectedDate.toDateString() !== new Date().toDateString() && (
            <Text style={styles.todayHint}>Tap to go to today</Text>
          )}
        </TouchableOpacity>
        
        <TouchableOpacity style={styles.dateButton} onPress={() => changeDate(1)}>
          <Ionicons name="chevron-forward" size={24} color="#111111" />
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.content}
        refreshControl={
          <RefreshControl refreshing={isLoading} onRefresh={loadData} />
        }
        showsVerticalScrollIndicator={false}
      >
        {/* Daily Summary */}
        <NutritionSummaryCard />

        {/* Health Tips */}
        <NutritionHealthTips
          healthTips={healthTips}
          onGenerateTips={handleGenerateHealthTips}
          isGenerating={isGeneratingTips}
          hasData={nutritionEntries.length > 0}
        />

        {/* Food Entries */}
        <View style={styles.entriesSection}>
          <Text style={styles.sectionTitle}>Food Entries</Text>
          
          {nutritionEntries.length === 0 ? (
            <View style={styles.emptyState}>
              <Ionicons name="restaurant-outline" size={60} color="#ccc" />
              <Text style={styles.emptyStateText}>No food entries for this day</Text>
              <Text style={styles.emptyStateSubtext}>
                Use the Nutrition tab to scan food and add entries
              </Text>
            </View>
          ) : (
            nutritionEntries.map((entry) => (
              <FoodEntryCard key={entry.id} entry={entry} />
            ))
          )}
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  header: {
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
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#111111',
    fontFamily: 'Inter-Bold',
  },
  subtitle: {
    fontSize: 14,
    color: '#666',
    marginTop: 4,
    fontFamily: 'Inter-Regular',
  },
  dateNavigation: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'white',
    paddingVertical: 16,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  dateButton: {
    padding: 8,
  },
  dateDisplay: {
    flex: 1,
    alignItems: 'center',
  },
  dateText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111111',
    fontFamily: 'Inter-SemiBold',
  },
  todayHint: {
    fontSize: 12,
    color: '#666',
    marginTop: 2,
    fontFamily: 'Inter-Regular',
  },
  content: {
    flex: 1,
  },
  summaryCard: {
    backgroundColor: 'white',
    margin: 16,
    borderRadius: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  summaryTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111111',
    marginBottom: 4,
    fontFamily: 'Inter-SemiBold',
  },
  summarySubtitle: {
    fontSize: 14,
    color: '#666',
    marginBottom: 16,
    fontFamily: 'Inter-Regular',
  },
  noDataText: {
    fontSize: 16,
    color: '#999',
    textAlign: 'center',
    marginTop: 20,
    fontFamily: 'Inter-Regular',
  },
  macroGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  macroItem: {
    alignItems: 'center',
    flex: 1,
  },
  macroValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#111111',
    fontFamily: 'Inter-Bold',
  },
  macroLabel: {
    fontSize: 12,
    color: '#666',
    marginTop: 2,
    fontFamily: 'Inter-Regular',
  },
  macroPercent: {
    fontSize: 12,
    fontWeight: '600',
    marginTop: 2,
    fontFamily: 'Inter-SemiBold',
  },
  entriesSection: {
    margin: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111111',
    marginBottom: 12,
    fontFamily: 'Inter-SemiBold',
  },
  entryCard: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  entryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  entryInfo: {
    flex: 1,
  },
  entryName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111111',
    fontFamily: 'Inter-SemiBold',
  },
  entryTime: {
    fontSize: 14,
    color: '#666',
    marginTop: 2,
    fontFamily: 'Inter-Regular',
  },
  entryServing: {
    fontSize: 12,
    color: '#999',
    marginTop: 2,
    fontFamily: 'Inter-Regular',
  },
  deleteButton: {
    padding: 8,
    marginTop: -8,
    marginRight: -8,
  },
  nutritionGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
  },
  nutritionItem: {
    alignItems: 'center',
    flex: 1,
  },
  nutritionValue: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111111',
    fontFamily: 'Inter-SemiBold',
  },
  nutritionLabel: {
    fontSize: 12,
    color: '#666',
    marginTop: 2,
    fontFamily: 'Inter-Regular',
  },
  entryNotes: {
    fontSize: 14,
    color: '#666',
    marginTop: 8,
    fontStyle: 'italic',
    fontFamily: 'Inter-Regular',
  },
  improvementTipContainer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginTop: 8,
    padding: 6,
    backgroundColor: '#fff9e6',
    borderRadius: 4,
    borderLeftWidth: 2,
    borderLeftColor: '#f39c12',
  },
  improvementTipText: {
    fontSize: 11,
    color: '#d68910',
    fontFamily: 'Inter-Medium',
    flex: 1,
    marginLeft: 4,
    lineHeight: 14,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  emptyStateText: {
    fontSize: 16,
    color: '#999',
    marginTop: 16,
    fontFamily: 'Inter-Regular',
  },
  emptyStateSubtext: {
    fontSize: 14,
    color: '#ccc',
    marginTop: 8,
    textAlign: 'center',
    fontFamily: 'Inter-Regular',
  },
});

export default FoodLogScreen;

import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEYS = {
  NUTRITION_BY_DATE: '@nutrition_by_date',
  NUTRITION_GOALS: '@nutrition_goals',
};

/**
 * Get date string in YYYY-MM-DD format
 */
const getDateString = (date) => {
  const d = new Date(date);
  return d.getFullYear() + '-' + 
         String(d.getMonth() + 1).padStart(2, '0') + '-' + 
         String(d.getDate()).padStart(2, '0');
};

/**
 * Save nutrition entry for a specific date
 */
export const saveNutritionEntry = async (date, nutritionEntry) => {
  try {
    const dateString = getDateString(date);
    const nutritionDataJson = await AsyncStorage.getItem(STORAGE_KEYS.NUTRITION_BY_DATE);
    
    let nutritionData = {};
    if (nutritionDataJson) {
      nutritionData = JSON.parse(nutritionDataJson);
    }
    
    if (!nutritionData[dateString]) {
      nutritionData[dateString] = [];
    }
    
    // Add timestamp and unique ID to the entry
    const entry = {
      ...nutritionEntry,
      id: Date.now().toString(),
      timestamp: new Date().toISOString(),
      date: dateString,
    };
    
    nutritionData[dateString].push(entry);
    await AsyncStorage.setItem(STORAGE_KEYS.NUTRITION_BY_DATE, JSON.stringify(nutritionData));
    
    return entry;
  } catch (error) {
    console.error('Error saving nutrition entry:', error);
    throw error;
  }
};

/**
 * Load nutrition entries for a specific date
 */
export const loadNutritionForDate = async (date) => {
  try {
    const dateString = getDateString(date);
    const nutritionDataJson = await AsyncStorage.getItem(STORAGE_KEYS.NUTRITION_BY_DATE);
    
    if (nutritionDataJson) {
      const nutritionData = JSON.parse(nutritionDataJson);
      return nutritionData[dateString] || [];
    }
    
    return [];
  } catch (error) {
    console.error('Error loading nutrition for date:', error);
    return [];
  }
};

/**
 * Delete a nutrition entry
 */
export const deleteNutritionEntry = async (date, entryId) => {
  try {
    const dateString = getDateString(date);
    const nutritionDataJson = await AsyncStorage.getItem(STORAGE_KEYS.NUTRITION_BY_DATE);
    
    if (nutritionDataJson) {
      const nutritionData = JSON.parse(nutritionDataJson);
      
      if (nutritionData[dateString]) {
        nutritionData[dateString] = nutritionData[dateString].filter(
          entry => entry.id !== entryId
        );
        
        await AsyncStorage.setItem(STORAGE_KEYS.NUTRITION_BY_DATE, JSON.stringify(nutritionData));
        return true;
      }
    }
    
    return false;
  } catch (error) {
    console.error('Error deleting nutrition entry:', error);
    throw error;
  }
};

/**
 * Get nutrition totals for a specific date
 */
export const getNutritionTotalsForDate = async (date) => {
  try {
    const entries = await loadNutritionForDate(date);
    
    const totals = {
      calories: 0,
      protein: 0,
      fat: 0,
      carbs: 0,
      fiber: 0,
      sugar: 0,
      count: entries.length,
    };
    
    entries.forEach(entry => {
      totals.calories += entry.calories || 0;
      totals.protein += entry.protein || 0;
      totals.fat += entry.fat || 0;
      totals.carbs += entry.carbs || 0;
      totals.fiber += entry.fiber || 0;
      totals.sugar += entry.sugar || 0;
    });
    
    return totals;
  } catch (error) {
    console.error('Error calculating nutrition totals:', error);
    return {
      calories: 0,
      protein: 0,
      fat: 0,
      carbs: 0,
      fiber: 0,
      sugar: 0,
      count: 0,
    };
  }
};

/**
 * Get nutrition data for a date range
 */
export const getNutritionDataForDateRange = async (startDate, endDate) => {
  try {
    const nutritionDataJson = await AsyncStorage.getItem(STORAGE_KEYS.NUTRITION_BY_DATE);
    
    if (!nutritionDataJson) {
      return {};
    }
    
    const allNutritionData = JSON.parse(nutritionDataJson);
    const filteredData = {};
    
    const start = new Date(startDate);
    const end = new Date(endDate);
    
    Object.keys(allNutritionData).forEach(dateString => {
      const date = new Date(dateString);
      if (date >= start && date <= end) {
        filteredData[dateString] = allNutritionData[dateString];
      }
    });
    
    return filteredData;
  } catch (error) {
    console.error('Error getting nutrition data for date range:', error);
    return {};
  }
};

/**
 * Save user's nutrition goals
 */
export const saveNutritionGoals = async (goals) => {
  try {
    await AsyncStorage.setItem(STORAGE_KEYS.NUTRITION_GOALS, JSON.stringify(goals));
  } catch (error) {
    console.error('Error saving nutrition goals:', error);
    throw error;
  }
};

/**
 * Load user's nutrition goals
 */
export const loadNutritionGoals = async () => {
  try {
    const goalsJson = await AsyncStorage.getItem(STORAGE_KEYS.NUTRITION_GOALS);
    
    if (goalsJson) {
      return JSON.parse(goalsJson);
    }
    
    // Return default goals if none saved
    return {
      calories: 2000,
      protein: 150,
      fat: 65,
      carbs: 250,
      fiber: 25,
      sugar: 50,
    };
  } catch (error) {
    console.error('Error loading nutrition goals:', error);
    return {
      calories: 2000,
      protein: 150,
      fat: 65,
      carbs: 250,
      fiber: 25,
      sugar: 50,
    };
  }
};

/**
 * Clear all nutrition data
 */
export const clearAllNutritionData = async () => {
  try {
    await AsyncStorage.multiRemove([
      STORAGE_KEYS.NUTRITION_BY_DATE,
      STORAGE_KEYS.NUTRITION_GOALS,
    ]);
  } catch (error) {
    console.error('Error clearing nutrition data:', error);
    throw error;
  }
};

/**
 * Get weekly nutrition summary
 */
export const getWeeklyNutritionSummary = async (startDate) => {
  try {
    const endDate = new Date(startDate);
    endDate.setDate(endDate.getDate() + 6); // 7 days total
    
    const weekData = await getNutritionDataForDateRange(startDate, endDate);
    
    const summary = {
      totalCalories: 0,
      totalProtein: 0,
      totalFat: 0,
      totalCarbs: 0,
      totalFiber: 0,
      totalSugar: 0,
      avgCaloriesPerDay: 0,
      daysWithData: 0,
      dailyBreakdown: {},
    };
    
    Object.keys(weekData).forEach(dateString => {
      const dayEntries = weekData[dateString];
      let dayTotals = {
        calories: 0,
        protein: 0,
        fat: 0,
        carbs: 0,
        fiber: 0,
        sugar: 0,
        count: dayEntries.length,
      };
      
      dayEntries.forEach(entry => {
        dayTotals.calories += entry.calories || 0;
        dayTotals.protein += entry.protein || 0;
        dayTotals.fat += entry.fat || 0;
        dayTotals.carbs += entry.carbs || 0;
        dayTotals.fiber += entry.fiber || 0;
        dayTotals.sugar += entry.sugar || 0;
      });
      
      summary.dailyBreakdown[dateString] = dayTotals;
      
      if (dayTotals.count > 0) {
        summary.daysWithData++;
        summary.totalCalories += dayTotals.calories;
        summary.totalProtein += dayTotals.protein;
        summary.totalFat += dayTotals.fat;
        summary.totalCarbs += dayTotals.carbs;
        summary.totalFiber += dayTotals.fiber;
        summary.totalSugar += dayTotals.sugar;
      }
    });
    
    if (summary.daysWithData > 0) {
      summary.avgCaloriesPerDay = Math.round(summary.totalCalories / summary.daysWithData);
    }
    
    return summary;
  } catch (error) {
    console.error('Error getting weekly nutrition summary:', error);
    return null;
  }
};

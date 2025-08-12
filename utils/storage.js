import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEYS = {
  HABITS: '@habits',
  HABITS_BY_DATE: '@habits_by_date',
  LAST_RESET_DATE: '@last_reset_date',
};

// Default sample habits for new users
const DEFAULT_HABITS = [
  { id: 1, title: 'Drink 8 glasses of water', emoji: '💧', completed: false },
  { id: 2, title: 'Exercise for 30 minutes', emoji: '🏃‍♀️', completed: false },
  { id: 3, title: 'Read for 20 minutes', emoji: '📚', completed: false },
  { id: 4, title: 'Meditate for 10 minutes', emoji: '🧘‍♀️', completed: false },
  { id: 5, title: 'Take vitamins', emoji: '💊', completed: false },
];

/**
 * Save habits to AsyncStorage
 */
export const saveHabits = async (habits) => {
  try {
    await AsyncStorage.setItem(STORAGE_KEYS.HABITS, JSON.stringify(habits));
  } catch (error) {
    console.error('Error saving habits:', error);
  }
};

/**
 * Load habits from AsyncStorage
 */
export const loadHabits = async () => {
  try {
    const habitsJson = await AsyncStorage.getItem(STORAGE_KEYS.HABITS);
    if (habitsJson) {
      return JSON.parse(habitsJson);
    } else {
      // First time user - return default habits and save them
      await saveHabits(DEFAULT_HABITS);
      return DEFAULT_HABITS;
    }
  } catch (error) {
    console.error('Error loading habits:', error);
    return DEFAULT_HABITS;
  }
};

/**
 * Reset all habit completions for a new day
 */
export const resetDailyHabits = async (habits) => {
  try {
    const resetHabits = habits.map(habit => ({
      ...habit,
      completed: false,
    }));
    await saveHabits(resetHabits);
    return resetHabits;
  } catch (error) {
    console.error('Error resetting daily habits:', error);
    return habits;
  }
};

/**
 * Check if habits need to be reset for a new day
 */
export const checkAndResetIfNewDay = async (habits) => {
  try {
    const today = new Date().toDateString();
    const lastResetDate = await AsyncStorage.getItem(STORAGE_KEYS.LAST_RESET_DATE);
    
    if (lastResetDate !== today) {
      // It's a new day, reset habits
      await AsyncStorage.setItem(STORAGE_KEYS.LAST_RESET_DATE, today);
      return await resetDailyHabits(habits);
    }
    
    return habits;
  } catch (error) {
    console.error('Error checking for new day:', error);
    return habits;
  }
};

/**
 * Add a new habit
 */
export const addHabit = async (currentHabits, newHabit) => {
  try {
    const updatedHabits = [...currentHabits, newHabit];
    await saveHabits(updatedHabits);
    return updatedHabits;
  } catch (error) {
    console.error('Error adding habit:', error);
    return currentHabits;
  }
};

/**
 * Update a specific habit
 */
export const updateHabit = async (habits, habitId, updates) => {
  try {
    const updatedHabits = habits.map(habit =>
      habit.id === habitId ? { ...habit, ...updates } : habit
    );
    await saveHabits(updatedHabits);
    return updatedHabits;
  } catch (error) {
    console.error('Error updating habit:', error);
    return habits;
  }
};

/**
 * Delete a habit
 */
export const deleteHabit = async (habits, habitId) => {
  try {
    const updatedHabits = habits.filter(habit => habit.id !== habitId);
    await saveHabits(updatedHabits);
    return updatedHabits;
  } catch (error) {
    console.error('Error deleting habit:', error);
    return habits;
  }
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
 * Load habits for a specific date
 */
export const loadHabitsForDate = async (date) => {
  try {
    const dateString = getDateString(date);
    const habitsDataJson = await AsyncStorage.getItem(STORAGE_KEYS.HABITS_BY_DATE);
    
    if (habitsDataJson) {
      const habitsData = JSON.parse(habitsDataJson);
      
      if (habitsData[dateString]) {
        return habitsData[dateString];
      }
    }
    
    // If no data for this date, load the user's habit templates and create fresh entries
    const templates = await loadHabitTemplates();
    const freshHabits = templates.map(template => ({
      ...template,
      completed: false,
      date: dateString,
    }));
    
    await saveHabitsForDate(date, freshHabits);
    return freshHabits;
  } catch (error) {
    console.error('Error loading habits for date:', error);
    return DEFAULT_HABITS.map(habit => ({ ...habit, completed: false, date: getDateString(date) }));
  }
};

/**
 * Save habits for a specific date
 */
export const saveHabitsForDate = async (date, habits) => {
  try {
    const dateString = getDateString(date);
    const habitsDataJson = await AsyncStorage.getItem(STORAGE_KEYS.HABITS_BY_DATE);
    
    let habitsData = {};
    if (habitsDataJson) {
      habitsData = JSON.parse(habitsDataJson);
    }
    
    habitsData[dateString] = habits;
    await AsyncStorage.setItem(STORAGE_KEYS.HABITS_BY_DATE, JSON.stringify(habitsData));
  } catch (error) {
    console.error('Error saving habits for date:', error);
  }
};

/**
 * Load habit templates (the user's list of habits without completion status)
 */
export const loadHabitTemplates = async () => {
  try {
    const habitsJson = await AsyncStorage.getItem(STORAGE_KEYS.HABITS);
    if (habitsJson) {
      return JSON.parse(habitsJson);
    } else {
      // First time user - return default habits and save them
      await saveHabitTemplates(DEFAULT_HABITS);
      return DEFAULT_HABITS;
    }
  } catch (error) {
    console.error('Error loading habit templates:', error);
    return DEFAULT_HABITS;
  }
};

/**
 * Save habit templates (when user adds/removes habits)
 */
export const saveHabitTemplates = async (habits) => {
  try {
    const templates = habits.map(habit => ({
      id: habit.id,
      title: habit.title,
      emoji: habit.emoji,
      createdAt: habit.createdAt || new Date().toISOString(),
    }));
    await AsyncStorage.setItem(STORAGE_KEYS.HABITS, JSON.stringify(templates));
  } catch (error) {
    console.error('Error saving habit templates:', error);
  }
};

/**
 * Add a new habit template (will appear on all days going forward)
 */
export const addHabitTemplate = async (newHabit) => {
  try {
    const currentTemplates = await loadHabitTemplates();
    const updatedTemplates = [...currentTemplates, {
      id: newHabit.id,
      title: newHabit.title,
      emoji: newHabit.emoji,
      createdAt: newHabit.createdAt || new Date().toISOString(),
    }];
    await saveHabitTemplates(updatedTemplates);
    return updatedTemplates;
  } catch (error) {
    console.error('Error adding habit template:', error);
    return await loadHabitTemplates();
  }
};

/**
 * Add a new habit template and update today's habits to include it
 */
export const addHabitTemplateAndUpdateToday = async (newHabit) => {
  try {
    // Add to templates
    await addHabitTemplate(newHabit);
    
    // Get today's date string
    const today = new Date();
    const dateString = getDateString(today);
    
    // Load existing habits for today
    const existingHabits = await loadHabitsForDate(today);
    
    // Check if the new habit is already in today's habits
    const habitExists = existingHabits.some(habit => habit.id === newHabit.id);
    
    if (!habitExists) {
      // Add the new habit to today's habits
      const newHabitForToday = {
        ...newHabit,
        completed: false,
        date: dateString,
      };
      
      const updatedHabits = [...existingHabits, newHabitForToday];
      await saveHabitsForDate(today, updatedHabits);
      return updatedHabits;
    }
    
    return existingHabits;
  } catch (error) {
    console.error('Error adding habit template and updating today:', error);
    return await loadHabitsForDate(new Date());
  }
};

/**
 * Update a habit for a specific date
 */
export const updateHabitForDate = async (date, habitId, updates) => {
  try {
    const habits = await loadHabitsForDate(date);
    const updatedHabits = habits.map(habit =>
      habit.id === habitId ? { ...habit, ...updates } : habit
    );
    await saveHabitsForDate(date, updatedHabits);
    return updatedHabits;
  } catch (error) {
    console.error('Error updating habit for date:', error);
    return await loadHabitsForDate(date);
  }
};

/**
 * Get habits data for a date range (for analytics/heatmap)
 */
export const getHabitsDataForDateRange = async (startDate, endDate) => {
  try {
    const habitsDataJson = await AsyncStorage.getItem(STORAGE_KEYS.HABITS_BY_DATE);
    
    if (!habitsDataJson) {
      return {};
    }
    
    const allHabitsData = JSON.parse(habitsDataJson);
    const filteredData = {};
    
    // Filter data for the specified date range
    const start = new Date(startDate);
    const end = new Date(endDate);
    
    Object.keys(allHabitsData).forEach(dateString => {
      const date = new Date(dateString);
      if (date >= start && date <= end) {
        filteredData[dateString] = allHabitsData[dateString];
      }
    });
    
    return filteredData;
  } catch (error) {
    console.error('Error getting habits data for date range:', error);
    return {};
  }
};

/**
 * Get habits data for a specific month
 */
export const getHabitsDataForMonth = async (year, month) => {
  try {
    const startDate = new Date(year, month, 1);
    const endDate = new Date(year, month + 1, 0); // Last day of month
    
    return await getHabitsDataForDateRange(startDate, endDate);
  } catch (error) {
    console.error('Error getting habits data for month:', error);
    return {};
  }
};

/**
 * Add multiple habits to both templates and today's habits
 */
export const addMultipleHabitsToToday = async (habits) => {
  try {
    // Add to habit templates
    const existingTemplates = await loadHabitTemplates();
    const newTemplates = [...existingTemplates, ...habits];
    await saveHabitTemplates(newTemplates);

    // Add to today's habits
    const today = new Date();
    const todayHabits = await loadHabitsForDate(today);
    
    const newTodayHabits = habits.map(habit => ({
      ...habit,
      completed: false,
      date: getDateString(today),
    }));
    
    const updatedTodayHabits = [...todayHabits, ...newTodayHabits];
    await saveHabitsForDate(today, updatedTodayHabits);
    
    return updatedTodayHabits;
  } catch (error) {
    console.error('Error adding multiple habits:', error);
    throw error;
  }
};

/**
 * Delete a habit completely from templates and all historical data
 */
export const deleteHabitCompletely = async (habitId) => {
  try {
    // Remove from habit templates
    const templates = await loadHabitTemplates();
    const updatedTemplates = templates.filter(habit => habit.id !== habitId);
    await saveHabitTemplates(updatedTemplates);

    // Remove from all historical data
    const habitsDataJson = await AsyncStorage.getItem(STORAGE_KEYS.HABITS_BY_DATE);
    
    if (habitsDataJson) {
      const allHabitsData = JSON.parse(habitsDataJson);
      
      // Remove the habit from each date's data
      Object.keys(allHabitsData).forEach(dateString => {
        allHabitsData[dateString] = allHabitsData[dateString].filter(
          habit => habit.id !== habitId
        );
      });
      
      await AsyncStorage.setItem(STORAGE_KEYS.HABITS_BY_DATE, JSON.stringify(allHabitsData));
    }
    
    return true;
  } catch (error) {
    console.error('Error deleting habit completely:', error);
    throw error;
  }
};

/**
 * Clear all data (for testing or reset)
 */
export const clearAllData = async () => {
  try {
    await AsyncStorage.multiRemove([STORAGE_KEYS.HABITS, STORAGE_KEYS.HABITS_BY_DATE, STORAGE_KEYS.LAST_RESET_DATE]);
  } catch (error) {
    console.error('Error clearing data:', error);
  }
};

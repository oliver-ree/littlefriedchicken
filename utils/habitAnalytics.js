/**
 * Get all days in a given month
 */
export const getDaysInMonth = (year, month) => {
  const days = [];
  const date = new Date(year, month, 1);
  
  while (date.getMonth() === month) {
    days.push(new Date(date));
    date.setDate(date.getDate() + 1);
  }
  
  return days;
};

/**
 * Get date string in YYYY-MM-DD format
 */
export const getDateString = (date) => {
  const d = new Date(date);
  return d.getFullYear() + '-' + 
         String(d.getMonth() + 1).padStart(2, '0') + '-' + 
         String(d.getDate()).padStart(2, '0');
};

/**
 * Calculate streak status for a habit on a specific day
 */
export const calculateStreakStatus = (habitId, targetDate, habitsData) => {
  const dateStr = getDateString(targetDate);
  const dayData = habitsData[dateStr];
  
  // Find the habit for this day
  const habit = dayData?.find(h => h.id === habitId);
  const isCompleted = habit?.completed || false;
  
  if (!isCompleted) {
    // Check how many consecutive days it was missed
    const missedDays = getConsecutiveMissedDays(habitId, targetDate, habitsData);
    return {
      status: missedDays >= 2 ? 'missed-multiple' : 'missed',
      completed: false,
      streak: 0,
    };
  }
  
  // It's completed, check for streak
  const streak = getCompletionStreak(habitId, targetDate, habitsData);
  return {
    status: streak >= 3 ? 'streak' : 'completed',
    completed: true,
    streak,
  };
};

/**
 * Get consecutive missed days leading up to and including target date
 */
const getConsecutiveMissedDays = (habitId, targetDate, habitsData) => {
  let missedCount = 0;
  const date = new Date(targetDate);
  
  // Check backwards from target date
  while (true) {
    const dateStr = getDateString(date);
    const dayData = habitsData[dateStr];
    const habit = dayData?.find(h => h.id === habitId);
    
    if (!habit || habit.completed) {
      break; // Found a completed day or no data, stop counting
    }
    
    missedCount++;
    date.setDate(date.getDate() - 1);
    
    // Don't go back more than 30 days
    if (missedCount > 30) break;
  }
  
  return missedCount;
};

/**
 * Get completion streak leading up to and including target date
 */
const getCompletionStreak = (habitId, targetDate, habitsData) => {
  let streak = 0;
  const date = new Date(targetDate);
  
  // Check backwards from target date
  while (true) {
    const dateStr = getDateString(date);
    const dayData = habitsData[dateStr];
    const habit = dayData?.find(h => h.id === habitId);
    
    if (!habit || !habit.completed) {
      break; // Found a missed day or no data, stop counting
    }
    
    streak++;
    date.setDate(date.getDate() - 1);
    
    // Don't go back more than 30 days
    if (streak > 30) break;
  }
  
  return streak;
};

/**
 * Get color for habit status
 */
export const getStatusColor = (status) => {
  const colors = {
    'completed': '#4CAF50',      // Green
    'streak': '#2E7D32',         // Bright/Dark Green
    'missed': '#E0E0E0',         // Light Grey
    'missed-multiple': '#F44336', // Red
    'no-data': '#F5F5F5',        // Very light grey
  };
  
  return colors[status] || colors['no-data'];
};

/**
 * Generate heatmap data for a specific month
 */
export const generateHeatmapData = (year, month, habits, habitsData) => {
  const days = getDaysInMonth(year, month);
  const today = new Date();
  
  return habits.map(habit => ({
    id: habit.id,
    title: habit.title,
    emoji: habit.emoji,
    days: days.map(day => {
      // Don't show future days beyond today
      if (day > today) {
        return {
          date: day,
          status: 'no-data',
          color: getStatusColor('no-data'),
          isFuture: true,
        };
      }
      
      const streakData = calculateStreakStatus(habit.id, day, habitsData);
      return {
        date: day,
        status: streakData.status,
        color: getStatusColor(streakData.status),
        completed: streakData.completed,
        streak: streakData.streak,
        isFuture: false,
      };
    }),
  }));
};

/**
 * Get month statistics
 */
export const getMonthStats = (heatmapData) => {
  const stats = {
    totalDays: 0,
    completedDays: 0,
    missedDays: 0,
    streakDays: 0,
    completionRate: 0,
  };
  
  heatmapData.forEach(habit => {
    habit.days.forEach(day => {
      if (!day.isFuture) {
        stats.totalDays++;
        if (day.completed) {
          stats.completedDays++;
          if (day.status === 'streak') {
            stats.streakDays++;
          }
        } else {
          stats.missedDays++;
        }
      }
    });
  });
  
  stats.completionRate = stats.totalDays > 0 
    ? Math.round((stats.completedDays / stats.totalDays) * 100) 
    : 0;
  
  return stats;
};

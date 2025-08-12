import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
} from 'react-native';

const { width } = Dimensions.get('window');
const CONTAINER_MARGIN = 20;
const CONTAINER_WIDTH = width - (CONTAINER_MARGIN * 2);
const SQUARE_SIZE = (CONTAINER_WIDTH - 60) / 7; // 7 days per week, accounting for padding

export default function MonthCompletionHeatmap({ 
  year, 
  month, 
  habitsData = {}, 
  habitTemplates = [],
  onDayPress 
}) {
  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  const dayNames = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

  // Get the first day of the month and number of days
  const firstDayOfMonth = new Date(year, month, 1);
  const lastDayOfMonth = new Date(year, month + 1, 0);
  const daysInMonth = lastDayOfMonth.getDate();
  const startDayOfWeek = firstDayOfMonth.getDay(); // 0 = Sunday

  const getDateString = (date) => {
    const d = new Date(date);
    return d.getFullYear() + '-' + 
           String(d.getMonth() + 1).padStart(2, '0') + '-' + 
           String(d.getDate()).padStart(2, '0');
  };

  // Calculate completion percentage for a specific day
  const calculateDayCompletion = (dateString) => {
    const dayHabits = habitsData[dateString] || [];
    
    if (dayHabits.length === 0) {
      // If no habits tracked for this day, check if there were habits defined at this time
      // For simplicity, if no data exists, we'll consider it 0% (grey)
      return 0;
    }

    const completedCount = dayHabits.filter(habit => habit.completed).length;
    const totalCount = dayHabits.length;
    
    return totalCount > 0 ? (completedCount / totalCount) * 100 : 0;
  };

  // Get color based on completion percentage
  const getCompletionColor = (completionPercentage, isFuture = false) => {
    if (isFuture) return '#f5f5f5'; // Light grey for future days
    
    if (completionPercentage === 100) return '#2E7D32'; // Dark green - perfect day
    if (completionPercentage > 50) return '#4CAF50';    // Green - more than 50%
    if (completionPercentage > 0) return '#FFC107';     // Yellow - less than 50%
    return '#E0E0E0';                                   // Grey - 0%
  };

  // Get text color for readability
  const getTextColor = (completionPercentage, isFuture = false) => {
    if (isFuture) return '#999';
    if (completionPercentage > 50) return 'white'; // White text on green backgrounds
    return '#333'; // Dark text on grey/yellow backgrounds
  };

  // Generate calendar data
  const generateCalendarData = () => {
    const days = [];
    const today = new Date();
    
    // Add empty cells for days before the first day of the month
    for (let i = 0; i < startDayOfWeek; i++) {
      days.push({ isEmpty: true, key: `empty-start-${i}` });
    }
    
    // Add actual days of the month
    for (let day = 1; day <= daysInMonth; day++) {
      const date = new Date(year, month, day);
      const dateString = getDateString(date);
      const isToday = date.toDateString() === today.toDateString();
      const isFuture = date > today;
      const completionPercentage = calculateDayCompletion(dateString);
      
      days.push({
        day,
        date,
        dateString,
        isToday,
        isFuture,
        completionPercentage,
        isEmpty: false,
        key: `day-${day}`
      });
    }
    
    // Add empty cells at the end to complete the last week
    const totalCells = days.length;
    const remainingCells = 7 - (totalCells % 7);
    if (remainingCells < 7) {
      for (let i = 0; i < remainingCells; i++) {
        days.push({ isEmpty: true, key: `empty-end-${i}` });
      }
    }
    
    return days;
  };

  const handleDayPress = (dayData) => {
    if (!dayData.isEmpty && !dayData.isFuture && onDayPress) {
      onDayPress(dayData);
    }
  };

  const getSquareStyle = (dayData) => {
    const baseStyle = [styles.daySquare];
    
    if (dayData.isEmpty) {
      baseStyle.push(styles.emptySquare);
    } else {
      baseStyle.push({
        backgroundColor: getCompletionColor(dayData.completionPercentage, dayData.isFuture),
      });
      
      if (dayData.isToday) {
        baseStyle.push(styles.todaySquare);
      }
      
      if (dayData.isFuture) {
        baseStyle.push(styles.futureSquare);
      }
    }
    
    return baseStyle;
  };

  const calendarData = generateCalendarData();
  
  // Split days into weeks
  const weeks = [];
  for (let i = 0; i < calendarData.length; i += 7) {
    const week = calendarData.slice(i, i + 7);
    // Ensure each week has exactly 7 days
    while (week.length < 7) {
      week.push({ isEmpty: true, key: `padding-${i}-${week.length}` });
    }
    weeks.push(week);
  }

  // Calculate overall month stats
  const actualDays = calendarData.filter(day => !day.isEmpty && !day.isFuture);
  const perfectDays = actualDays.filter(day => day.completionPercentage === 100).length;
  const goodDays = actualDays.filter(day => day.completionPercentage > 50 && day.completionPercentage < 100).length;
  const partialDays = actualDays.filter(day => day.completionPercentage > 0 && day.completionPercentage <= 50).length;
  const missedDays = actualDays.filter(day => day.completionPercentage === 0).length;

  const averageCompletion = actualDays.length > 0 
    ? Math.round(actualDays.reduce((sum, day) => sum + day.completionPercentage, 0) / actualDays.length)
    : 0;

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.monthTitle}>
          {monthNames[month]} {year}
        </Text>
        <Text style={styles.subtitle}>Daily Completion Overview</Text>
      </View>

      {/* Stats Row */}
      <View style={styles.statsContainer}>
        <View style={styles.statItem}>
          <Text style={styles.statNumber}>{averageCompletion}%</Text>
          <Text style={styles.statLabel}>Average</Text>
        </View>
        <View style={styles.statItem}>
          <Text style={styles.statNumber}>{perfectDays}</Text>
          <Text style={styles.statLabel}>Perfect Days</Text>
        </View>
        <View style={styles.statItem}>
          <Text style={styles.statNumber}>{goodDays}</Text>
          <Text style={styles.statLabel}>Good Days</Text>
        </View>
        <View style={styles.statItem}>
          <Text style={styles.statNumber}>{missedDays}</Text>
          <Text style={styles.statLabel}>Missed Days</Text>
        </View>
      </View>

      {/* Calendar Grid */}
      <View style={styles.calendar}>
        {/* Day of week headers */}
        <View style={styles.weekRow}>
          {dayNames.map((dayName, index) => (
            <View key={index} style={styles.dayHeader}>
              <Text style={styles.dayHeaderText}>{dayName}</Text>
            </View>
          ))}
        </View>

        {/* Calendar weeks */}
        {weeks.map((week, weekIndex) => (
          <View key={weekIndex} style={styles.weekRow}>
            {week.map((dayData) => (
              <TouchableOpacity
                key={dayData.key}
                style={getSquareStyle(dayData)}
                onPress={() => handleDayPress(dayData)}
                activeOpacity={dayData.isEmpty || dayData.isFuture ? 1 : 0.7}
                disabled={dayData.isEmpty || dayData.isFuture}
              >
                {!dayData.isEmpty && (
                  <>
                    <Text style={[
                      styles.dayText,
                      { color: getTextColor(dayData.completionPercentage, dayData.isFuture) },
                      dayData.isToday && styles.todayDayText
                    ]}>
                      {dayData.day}
                    </Text>
                    {!dayData.isFuture && dayData.completionPercentage > 0 && (
                      <Text style={[
                        styles.percentageText,
                        { color: getTextColor(dayData.completionPercentage, dayData.isFuture) }
                      ]}>
                        {Math.round(dayData.completionPercentage)}%
                      </Text>
                    )}
                  </>
                )}
              </TouchableOpacity>
            ))}
          </View>
        ))}
      </View>

      {/* Legend */}
      <View style={styles.legend}>
        <Text style={styles.legendTitle}>Completion Legend:</Text>
        <View style={styles.legendRow}>
          <View style={styles.legendItem}>
            <View style={[styles.legendSquare, { backgroundColor: '#2E7D32' }]} />
            <Text style={styles.legendText}>Perfect (100%)</Text>
          </View>
          <View style={styles.legendItem}>
            <View style={[styles.legendSquare, { backgroundColor: '#4CAF50' }]} />
            <Text style={styles.legendText}>Good (&gt;50%)</Text>
          </View>
        </View>
        <View style={styles.legendRow}>
          <View style={styles.legendItem}>
            <View style={[styles.legendSquare, { backgroundColor: '#FFC107' }]} />
            <Text style={styles.legendText}>Partial (&lt;50%)</Text>
          </View>
          <View style={styles.legendItem}>
            <View style={[styles.legendSquare, { backgroundColor: '#E0E0E0' }]} />
            <Text style={styles.legendText}>Missed (0%)</Text>
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: 'white',
    marginHorizontal: CONTAINER_MARGIN,
    marginVertical: 16,
    padding: 20,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  header: {
    alignItems: 'center',
    marginBottom: 20,
  },
  monthTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1a1a1a',
    fontFamily: 'Inter-Bold',
  },
  subtitle: {
    fontSize: 14,
    color: '#666',
    marginTop: 4,
    fontFamily: 'Inter-Regular',
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 20,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  statItem: {
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1a1a1a',
    fontFamily: 'Inter-Bold',
  },
  statLabel: {
    fontSize: 10,
    color: '#666',
    marginTop: 2,
    fontFamily: 'Inter-Medium',
    textAlign: 'center',
  },
  calendar: {
    marginBottom: 20,
  },
  weekRow: {
    flexDirection: 'row',
    marginBottom: 4,
  },
  dayHeader: {
    flex: 1,
    height: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dayHeaderText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#666',
    fontFamily: 'Inter-SemiBold',
  },
  daySquare: {
    flex: 1,
    height: SQUARE_SIZE,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 8,
    marginBottom: 2,
    marginHorizontal: 1,
    minHeight: 40,
  },
  emptySquare: {
    backgroundColor: 'transparent',
  },
  todaySquare: {
    borderWidth: 2,
    borderColor: '#007AFF',
  },
  futureSquare: {
    opacity: 0.5,
  },
  dayText: {
    fontSize: 13,
    fontWeight: 'bold',
    fontFamily: 'Inter-Bold',
  },
  percentageText: {
    fontSize: 8,
    fontWeight: '600',
    fontFamily: 'Inter-SemiBold',
    marginTop: 1,
  },
  todayDayText: {
    fontWeight: 'bold',
  },
  legend: {
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
  },
  legendTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1a1a1a',
    marginBottom: 8,
    fontFamily: 'Inter-SemiBold',
  },
  legendRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  legendSquare: {
    width: 12,
    height: 12,
    borderRadius: 3,
    marginRight: 6,
  },
  legendText: {
    fontSize: 11,
    color: '#666',
    fontFamily: 'Inter-Regular',
  },
});

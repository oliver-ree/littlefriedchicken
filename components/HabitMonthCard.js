import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
} from 'react-native';

const { width } = Dimensions.get('window');
const CARD_MARGIN = 16;
const CARD_WIDTH = width - (CARD_MARGIN * 2);
const SQUARE_SIZE = (CARD_WIDTH - 60) / 7; // 7 days per week, accounting for padding

export default function HabitMonthCard({ 
  habit, 
  year, 
  month, 
  completionData = {}, 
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
      const isCompleted = completionData[dateString]?.completed || false;
      
      days.push({
        day,
        date,
        dateString,
        isToday,
        isFuture,
        isCompleted,
        isEmpty: false,
        key: `day-${day}`
      });
    }
    
    // Add empty cells at the end to complete the last week (ensure we have complete weeks of 7 days)
    const totalCells = days.length;
    const remainingCells = 7 - (totalCells % 7);
    if (remainingCells < 7) {
      for (let i = 0; i < remainingCells; i++) {
        days.push({ isEmpty: true, key: `empty-end-${i}` });
      }
    }
    
    return days;
  };

  const getDateString = (date) => {
    const d = new Date(date);
    return d.getFullYear() + '-' + 
           String(d.getMonth() + 1).padStart(2, '0') + '-' + 
           String(d.getDate()).padStart(2, '0');
  };

  const getSquareColor = (dayData) => {
    if (dayData.isEmpty) return 'transparent';
    if (dayData.isFuture) return '#f5f5f5';
    if (dayData.isCompleted) return '#4CAF50';
    return '#e0e0e0';
  };

  const getSquareStyle = (dayData) => {
    const baseStyle = [styles.daySquare];
    
    if (dayData.isEmpty) {
      baseStyle.push(styles.emptySquare);
    } else {
      baseStyle.push({
        backgroundColor: getSquareColor(dayData),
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

  const handleDayPress = (dayData) => {
    if (!dayData.isEmpty && !dayData.isFuture && onDayPress) {
      onDayPress(habit, dayData);
    }
  };

  const calendarData = generateCalendarData();
  
  // Split days into weeks - each week should have exactly 7 days
  const weeks = [];
  for (let i = 0; i < calendarData.length; i += 7) {
    const week = calendarData.slice(i, i + 7);
    // Ensure each week has exactly 7 days
    while (week.length < 7) {
      week.push({ isEmpty: true, key: `padding-${i}-${week.length}` });
    }
    weeks.push(week);
  }

  // Calculate completion stats
  const totalDays = calendarData.filter(day => !day.isEmpty && !day.isFuture).length;
  const completedDays = calendarData.filter(day => !day.isEmpty && day.isCompleted).length;
  const completionRate = totalDays > 0 ? Math.round((completedDays / totalDays) * 100) : 0;

  return (
    <View style={styles.card}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.habitInfo}>
          {habit.emoji && <Text style={styles.emoji}>{habit.emoji}</Text>}
          <View style={styles.habitText}>
            <Text style={styles.habitTitle} numberOfLines={1}>
              {habit.title}
            </Text>
            <Text style={styles.monthYear}>
              {monthNames[month]} {year}
            </Text>
          </View>
        </View>
        <View style={styles.stats}>
          <Text style={styles.completionRate}>{completionRate}%</Text>
          <Text style={styles.statsLabel}>Complete</Text>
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
                  <Text style={[
                    styles.dayText,
                    dayData.isCompleted && styles.completedDayText,
                    dayData.isToday && styles.todayDayText,
                    dayData.isFuture && styles.futureDayText
                  ]}>
                    {dayData.day}
                  </Text>
                )}
              </TouchableOpacity>
            ))}
          </View>
        ))}
      </View>

      {/* Legend */}
      <View style={styles.legend}>
        <View style={styles.legendItem}>
          <View style={[styles.legendSquare, { backgroundColor: '#4CAF50' }]} />
          <Text style={styles.legendText}>Completed</Text>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.legendSquare, { backgroundColor: '#e0e0e0' }]} />
          <Text style={styles.legendText}>Missed</Text>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.legendSquare, { backgroundColor: '#f5f5f5' }]} />
          <Text style={styles.legendText}>Future</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: 'white',
    borderRadius: 16,
    marginHorizontal: CARD_MARGIN,
    marginVertical: 8,
    padding: 16,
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
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  habitInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  emoji: {
    fontSize: 24,
    marginRight: 12,
  },
  habitText: {
    flex: 1,
  },
  habitTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1a1a1a',
    fontFamily: 'Inter-SemiBold',
  },
  monthYear: {
    fontSize: 14,
    color: '#666',
    marginTop: 2,
    fontFamily: 'Inter-Regular',
  },
  stats: {
    alignItems: 'flex-end',
  },
  completionRate: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#4CAF50',
    fontFamily: 'Inter-Bold',
  },
  statsLabel: {
    fontSize: 12,
    color: '#666',
    fontFamily: 'Inter-Medium',
  },
  calendar: {
    marginBottom: 16,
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
    borderRadius: 6,
    marginBottom: 2,
    marginHorizontal: 1,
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
    fontSize: 12,
    fontWeight: '600',
    color: '#333',
    fontFamily: 'Inter-SemiBold',
  },
  completedDayText: {
    color: 'white',
  },
  todayDayText: {
    color: '#007AFF',
    fontWeight: 'bold',
  },
  futureDayText: {
    color: '#999',
  },
  legend: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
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

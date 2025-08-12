import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Dimensions,
} from 'react-native';

const { width } = Dimensions.get('window');
const HABIT_LABEL_WIDTH = 32;

export default function HabitHeatmap({ heatmapData, month, year, onDayPress }) {
  // Calculate optimal square size based on device width and number of days
  const getDaysInMonth = (year, month) => {
    return new Date(year, month + 1, 0).getDate();
  };
  
  const daysInMonth = getDaysInMonth(year, month);
  const availableWidth = width - 32 - HABIT_LABEL_WIDTH - 16; // padding + label + margin
  const maxSquareSize = Math.floor(availableWidth / daysInMonth) - 2; // subtract margin
  const SQUARE_SIZE = Math.max(8, Math.min(12, maxSquareSize)); // min 8px, max 12px
  const SQUARE_MARGIN = Math.max(1, Math.floor(SQUARE_SIZE / 8)); // proportional margin
  
  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  // Create styles object with dynamic values
  const dynamicStyles = StyleSheet.create({
    habitLabel: {
      width: HABIT_LABEL_WIDTH,
      paddingRight: 8,
      height: SQUARE_SIZE + (SQUARE_MARGIN * 2),
      justifyContent: 'center',
      alignItems: 'center',
    },
  });

  const renderDayNumbers = () => {
    if (!heatmapData || heatmapData.length === 0) return null;
    
    const days = heatmapData[0].days;
    const showEveryNth = Math.ceil(days.length / 6); // Show ~6 numbers max
    
    return (
      <View style={styles.dayNumbersContainer}>
        <View style={styles.habitLabelSpace} />
        <View style={styles.daysRow}>
          {days.map((day, index) => (
            <View 
              key={index} 
              style={[
                styles.dayNumber, 
                { 
                  width: SQUARE_SIZE + SQUARE_MARGIN * 2,
                  marginHorizontal: SQUARE_MARGIN,
                }
              ]}
            >
              {index % showEveryNth === 0 && (
                <Text style={styles.dayNumberText}>
                  {day.date.getDate()}
                </Text>
              )}
            </View>
          ))}
        </View>
      </View>
    );
  };

  const renderHabitRow = (habit) => (
    <View key={habit.id} style={styles.habitRow}>
      <View style={dynamicStyles.habitLabel}>
        <View style={styles.habitLabelContent}>
          {habit.emoji ? (
            <Text style={styles.habitEmojiLarge}>{habit.emoji}</Text>
          ) : (
            <Text style={styles.habitLabelText} numberOfLines={2}>
              {habit.title}
            </Text>
          )}
        </View>
      </View>
      
      <View style={styles.daysContainer}>
        <View style={styles.daysRow}>
          {habit.days.map((day, index) => (
            <TouchableOpacity
              key={index}
              style={[
                styles.daySquare,
                { 
                  backgroundColor: day.color,
                  width: SQUARE_SIZE,
                  height: SQUARE_SIZE,
                  marginHorizontal: SQUARE_MARGIN,
                },
                day.isFuture && styles.futureDay,
              ]}
              onPress={() => onDayPress && onDayPress(habit, day)}
              activeOpacity={0.7}
              disabled={day.isFuture}
            >
              {/* Optional: Add streak indicator for long streaks */}
              {day.streak >= 7 && (
                <View style={styles.streakIndicator} />
              )}
            </TouchableOpacity>
          ))}
        </View>
      </View>
    </View>
  );

  const renderLegend = () => (
    <View style={styles.legend}>
      <Text style={styles.legendTitle}>Legend:</Text>
      <View style={styles.legendRow}>
        <View style={styles.legendItem}>
          <View style={[styles.legendSquare, { backgroundColor: '#4CAF50' }]} />
          <Text style={styles.legendText}>Completed</Text>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.legendSquare, { backgroundColor: '#2E7D32' }]} />
          <Text style={styles.legendText}>Streak (3+ days)</Text>
        </View>
      </View>
      <View style={styles.legendRow}>
        <View style={styles.legendItem}>
          <View style={[styles.legendSquare, { backgroundColor: '#E0E0E0' }]} />
          <Text style={styles.legendText}>Missed</Text>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.legendSquare, { backgroundColor: '#F44336' }]} />
          <Text style={styles.legendText}>Missed 2+ days</Text>
        </View>
      </View>
    </View>
  );

  if (!heatmapData || heatmapData.length === 0) {
    return (
      <View style={styles.emptyContainer}>
        <Text style={styles.emptyText}>No habits to display</Text>
        <Text style={styles.emptySubtext}>Add some habits to see your progress!</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.monthTitle}>
          {monthNames[month]} {year}
        </Text>
      </View>

      {renderDayNumbers()}

      <ScrollView style={styles.habitsContainer}>
        {heatmapData.map(renderHabitRow)}
      </ScrollView>

      {renderLegend()}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  header: {
    padding: 16,
    paddingBottom: 8,
  },
  monthTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1a1a1a',
    fontFamily: 'Inter-Bold',
    textAlign: 'center',
  },
  dayNumbersContainer: {
    flexDirection: 'row',
    marginBottom: 8,
    paddingHorizontal: 16,
  },
  habitLabelSpace: {
    width: HABIT_LABEL_WIDTH,
  },
  daysRow: {
    flexDirection: 'row',
  },
  dayNumber: {
    alignItems: 'center',
    justifyContent: 'center',
    height: 16,
  },
  dayNumberText: {
    fontSize: 10,
    color: '#666',
    fontFamily: 'Inter-Regular',
  },
  habitsContainer: {
    flex: 1,
    paddingHorizontal: 16,
  },
  habitRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
    paddingVertical: 2,
  },

  habitLabelContent: {
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
  },
  habitEmoji: {
    fontSize: 12,
    marginRight: 4,
  },
  habitEmojiLarge: {
    fontSize: 16,
    textAlign: 'center',
    lineHeight: 16,
  },
  habitLabelText: {
    fontSize: 12,
    color: '#1a1a1a',
    fontFamily: 'Inter-Medium',
    lineHeight: 16,
    flex: 1,
  },
  daysContainer: {
    flex: 1,
  },
  daySquare: {
    borderRadius: 2,
    position: 'relative',
  },
  futureDay: {
    opacity: 0.3,
  },
  streakIndicator: {
    position: 'absolute',
    top: 1,
    right: 1,
    width: 3,
    height: 3,
    borderRadius: 1.5,
    backgroundColor: '#FFD700', // Gold color for long streaks
  },
  legend: {
    padding: 16,
    backgroundColor: '#f8f9fa',
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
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
    marginBottom: 4,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginRight: 8,
  },
  legendSquare: {
    width: 12,
    height: 12,
    borderRadius: 2,
    marginRight: 6,
  },
  legendText: {
    fontSize: 11,
    color: '#666',
    fontFamily: 'Inter-Regular',
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 32,
  },
  emptyText: {
    fontSize: 18,
    color: '#999',
    textAlign: 'center',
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

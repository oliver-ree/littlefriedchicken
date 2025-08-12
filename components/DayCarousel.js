import React, { useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const { width } = Dimensions.get('window');
const DAY_WIDTH = 80;

export default function DayCarousel({ selectedDate, onDateChange }) {
  const scrollViewRef = useRef(null);

  // Generate array of dates (7 days before and after selected date)
  const generateDates = () => {
    const dates = [];
    const today = new Date();
    const selected = new Date(selectedDate);
    
    for (let i = -7; i <= 7; i++) {
      const date = new Date(selected);
      date.setDate(selected.getDate() + i);
      dates.push(date);
    }
    return dates;
  };

  const dates = generateDates();
  const selectedIndex = dates.findIndex(date => 
    date.toDateString() === new Date(selectedDate).toDateString()
  );

  const formatDay = (date) => {
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(today.getDate() - 1);
    const tomorrow = new Date(today);
    tomorrow.setDate(today.getDate() + 1);

    if (date.toDateString() === today.toDateString()) {
      return 'Today';
    } else if (date.toDateString() === yesterday.toDateString()) {
      return 'Yesterday';
    } else if (date.toDateString() === tomorrow.toDateString()) {
      return 'Tomorrow';
    } else {
      return date.toLocaleDateString('en-US', { weekday: 'short' });
    }
  };

  const formatDate = (date) => {
    return date.getDate().toString();
  };



  const isToday = (date) => {
    return date.toDateString() === new Date().toDateString();
  };

  const isSelected = (date) => {
    return date.toDateString() === new Date(selectedDate).toDateString();
  };

  return (
    <View style={styles.container}>
      <ScrollView
        ref={scrollViewRef}
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        style={styles.scrollView}
        contentOffset={{ x: (selectedIndex - 2) * DAY_WIDTH, y: 0 }}
      >
        {dates.map((date, index) => (
          <TouchableOpacity
            key={date.toISOString()}
            style={[
              styles.dayItem,
              isSelected(date) && styles.selectedDayItem,
              isToday(date) && !isSelected(date) && styles.todayDayItem,
            ]}
            onPress={() => onDateChange(date.toISOString())}
          >
            <Text
              style={[
                styles.dayText,
                isSelected(date) && styles.selectedDayText,
                isToday(date) && !isSelected(date) && styles.todayDayText,
              ]}
            >
              {formatDay(date)}
            </Text>
            <Text
              style={[
                styles.dateText,
                isSelected(date) && styles.selectedDateText,
                isToday(date) && !isSelected(date) && styles.todayDateText,
              ]}
            >
              {formatDate(date)}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: 'white',
    paddingVertical: 12,
  },

  scrollView: {
    paddingHorizontal: 10,
  },
  scrollContent: {
    paddingHorizontal: 10,
  },
  dayItem: {
    width: DAY_WIDTH,
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 8,
    marginHorizontal: 4,
    borderRadius: 12,
    backgroundColor: '#f8f9fa',
  },
  selectedDayItem: {
    backgroundColor: '#111111',
  },
  todayDayItem: {
    backgroundColor: '#e8f4f8',
    borderWidth: 1,
    borderColor: '#111111',
  },
  dayText: {
    fontSize: 12,
    color: '#666',
    marginBottom: 4,
    fontFamily: 'Inter-Medium',
  },
  selectedDayText: {
    color: 'white',
  },
  todayDayText: {
    color: '#111111',
  },
  dateText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1a1a1a',
    fontFamily: 'Inter-Bold',
  },
  selectedDateText: {
    color: 'white',
  },
  todayDateText: {
    color: '#111111',
  },
});

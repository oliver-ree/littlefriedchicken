import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
  Dimensions,
  PanResponder,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import EmojiConfetti from './EmojiConfetti';

const { width } = Dimensions.get('window');
const SWIPE_THRESHOLD = width * 0.3;

export default function HabitCard({ title, emoji, isCompleted = false, onToggle, onSwipeComplete, onDelete }) {
  const [completed, setCompleted] = useState(isCompleted);
  const [pan] = useState(new Animated.ValueXY());
  const [opacity] = useState(new Animated.Value(1));
  const [showConfetti, setShowConfetti] = useState(false);
  const [cardPosition, setCardPosition] = useState({ x: 0, y: 0 });

  const panResponder = PanResponder.create({
    onMoveShouldSetPanResponder: (evt, gestureState) => {
      return Math.abs(gestureState.dx) > 5;
    },
    onPanResponderMove: (evt, gestureState) => {
      pan.setValue({ x: gestureState.dx, y: 0 });
      
      // Update opacity based on swipe progress
      const progress = Math.min(Math.abs(gestureState.dx) / SWIPE_THRESHOLD, 1);
      opacity.setValue(1 - progress * 0.3);
    },
    onPanResponderRelease: (evt, gestureState) => {
      if (gestureState.dx > SWIPE_THRESHOLD) {
        // Swipe right - Complete the habit
        handleSwipeComplete();
      } else if (gestureState.dx < -SWIPE_THRESHOLD) {
        // Swipe left - Delete the habit
        handleSwipeDelete();
      } else {
        // Snap back
        Animated.parallel([
          Animated.spring(pan, {
            toValue: { x: 0, y: 0 },
            useNativeDriver: false,
          }),
          Animated.spring(opacity, {
            toValue: 1,
            useNativeDriver: false,
          }),
        ]).start();
      }
    },
  });

  const handleToggle = () => {
    const newCompleted = !completed;
    setCompleted(newCompleted);
    onToggle && onToggle(newCompleted);
    
    // Show confetti when completing (not when uncompleting)
    if (newCompleted) {
      setShowConfetti(true);
    }
  };

  const handleSwipeComplete = () => {
    if (!completed) {
      // Show confetti for swipe completion
      setShowConfetti(true);
      
      // Animate completion
      Animated.parallel([
        Animated.timing(pan, {
          toValue: { x: width, y: 0 },
          duration: 300,
          useNativeDriver: false,
        }),
        Animated.timing(opacity, {
          toValue: 0,
          duration: 300,
          useNativeDriver: false,
        }),
      ]).start(() => {
        setCompleted(true);
        onSwipeComplete && onSwipeComplete();
        // Reset position for next time
        pan.setValue({ x: 0, y: 0 });
        opacity.setValue(1);
      });
    }
  };

  const handleSwipeDelete = () => {
    // Animate deletion
    Animated.parallel([
      Animated.timing(pan, {
        toValue: { x: -width, y: 0 },
        duration: 300,
        useNativeDriver: false,
      }),
      Animated.timing(opacity, {
        toValue: 0,
        duration: 300,
        useNativeDriver: false,
      }),
    ]).start(() => {
      onDelete && onDelete();
    });
  };

  return (
    <View style={styles.wrapper}>
      {/* Background indicators for swipe actions */}
      <View style={styles.backgroundContainer}>
        <View style={styles.completeBackground}>
          <Ionicons name="checkmark-circle" size={24} color="white" />
          <Text style={styles.actionText}>Complete</Text>
        </View>
        <View style={styles.deleteBackground}>
          <Text style={styles.actionText}>Delete</Text>
          <Ionicons name="trash" size={24} color="white" />
        </View>
      </View>
      
      <Animated.View
        style={[
          styles.container,
          {
            transform: [{ translateX: pan.x }],
            opacity: opacity,
          },
          completed && styles.completedContainer,
        ]}
        {...panResponder.panHandlers}
        onLayout={(event) => {
          const { x, y, width, height } = event.nativeEvent.layout;
          // Calculate center position of the card
          setCardPosition({ 
            x: x + width / 2, 
            y: y + height / 2 
          });
        }}
      >
        <View style={styles.content}>
          {emoji && <Text style={styles.emoji}>{emoji}</Text>}
          
          <View style={styles.textContainer}>
            <Text style={[styles.title, completed && styles.completedTitle]}>
              {title}
            </Text>
          </View>

          <TouchableOpacity
            style={[styles.checkbox, completed && styles.checkboxCompleted]}
            onPress={handleToggle}
            activeOpacity={0.7}
          >
            {completed && (
              <Ionicons name="checkmark" size={16} color="white" />
            )}
          </TouchableOpacity>
        </View>
      </Animated.View>
      
      {/* Emoji Confetti Animation */}
      <EmojiConfetti
        emoji={emoji}
        isVisible={showConfetti}
        onComplete={() => setShowConfetti(false)}
        startPosition={cardPosition}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    marginVertical: 6,
    marginHorizontal: 16,
  },
  backgroundContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    flexDirection: 'row',
    borderRadius: 12,
    overflow: 'hidden',
  },
  completeBackground: {
    flex: 1,
    backgroundColor: '#4CAF50',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-start',
    paddingLeft: 20,
  },
  deleteBackground: {
    flex: 1,
    backgroundColor: '#f44336',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    paddingRight: 20,
  },
  actionText: {
    color: 'white',
    fontWeight: '600',
    fontSize: 14,
    marginHorizontal: 8,
    fontFamily: 'Inter-SemiBold',
  },
  container: {
    backgroundColor: 'white',
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 3,
  },
  completedContainer: {
    backgroundColor: '#f8f9fa',
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#ddd',
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 12,
  },
  checkboxCompleted: {
    backgroundColor: '#4CAF50',
    borderColor: '#4CAF50',
  },
  textContainer: {
    flex: 1,
  },

  emoji: {
    fontSize: 20,
    marginRight: 12,
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1a1a1a',
    fontFamily: 'Inter-SemiBold',
    flex: 1,
  },
  completedTitle: {
    color: '#999',
    textDecorationLine: 'line-through',
  },

});

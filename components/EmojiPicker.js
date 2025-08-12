import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
} from 'react-native';

const HABIT_EMOJIS = [
  // Health & Fitness
  '💧', '🏃‍♀️', '🧘‍♀️', '💊', '🥗', '🏋️‍♀️', '🚴‍♀️', '🏊‍♀️', '🚶‍♀️', '🧘‍♂️',
  // Learning & Work
  '📚', '✍️', '💻', '🎨', '🎵', '🎯', '📝', '🧠', '💡', '📖',
  // Lifestyle
  '😴', '☀️', '🌙', '🧹', '🪴', '📱', '🎮', '📺', '🍳', '🛁',
  // Social & Emotional
  '❤️', '😊', '🙏', '📞', '👥', '🤗', '💭', '🎉', '🌟', '✨',
  // Nature & Activities
  '🌱', '🌸', '🌞', '⭐', '🔥', '💎', '🏆', '✅', '🎪', '🎭',
  // Food & Drink
  '🍎', '🥤', '☕', '🥛', '🍌', '🥑', '🍇', '🥕', '🍊', '🥝',
];

const EMOJI_CATEGORIES = [
  { title: 'Health & Fitness', emojis: HABIT_EMOJIS.slice(0, 10) },
  { title: 'Learning & Work', emojis: HABIT_EMOJIS.slice(10, 20) },
  { title: 'Lifestyle', emojis: HABIT_EMOJIS.slice(20, 30) },
  { title: 'Social & Emotional', emojis: HABIT_EMOJIS.slice(30, 40) },
  { title: 'Nature & Activities', emojis: HABIT_EMOJIS.slice(40, 50) },
  { title: 'Food & Drink', emojis: HABIT_EMOJIS.slice(50, 60) },
];

export default function EmojiPicker({ selectedEmoji, onEmojiSelect, visible }) {
  if (!visible) return null;

  return (
    <View style={styles.container}>
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Text style={styles.title}>Choose an emoji</Text>
          {selectedEmoji && (
            <TouchableOpacity 
              onPress={() => onEmojiSelect('')}
              style={styles.clearButton}
            >
              <Text style={styles.clearButtonText}>Remove</Text>
            </TouchableOpacity>
          )}
        </View>

        {EMOJI_CATEGORIES.map((category, categoryIndex) => (
          <View key={categoryIndex} style={styles.category}>
            <Text style={styles.categoryTitle}>{category.title}</Text>
            <View style={styles.emojiGrid}>
              {category.emojis.map((emoji, index) => (
                <TouchableOpacity
                  key={index}
                  style={[
                    styles.emojiButton,
                    selectedEmoji === emoji && styles.selectedEmojiButton
                  ]}
                  onPress={() => onEmojiSelect(emoji)}
                >
                  <Text style={styles.emojiText}>{emoji}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    maxHeight: 300,
    backgroundColor: '#f8f9fa',
    borderRadius: 12,
    marginVertical: 16,
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  scrollView: {
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1a1a1a',
    fontFamily: 'Inter-SemiBold',
  },
  clearButton: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    backgroundColor: '#f44336',
    borderRadius: 6,
  },
  clearButtonText: {
    color: 'white',
    fontSize: 12,
    fontFamily: 'Inter-Medium',
  },
  category: {
    marginBottom: 20,
  },
  categoryTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
    marginBottom: 8,
    fontFamily: 'Inter-SemiBold',
  },
  emojiGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  emojiButton: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 8,
    marginBottom: 8,
    backgroundColor: 'white',
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  selectedEmojiButton: {
    backgroundColor: '#007AFF',
    borderColor: '#007AFF',
  },
  emojiText: {
    fontSize: 20,
  },
});

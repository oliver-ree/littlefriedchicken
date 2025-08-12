import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import EmojiPicker from '../components/EmojiPicker';

export default function AddHabitScreen({ navigation, route }) {
  const [habitName, setHabitName] = useState('');
  const [selectedEmoji, setSelectedEmoji] = useState('');
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const { onSave } = route.params || {};

  const handleSave = () => {
    if (!habitName.trim()) {
      Alert.alert('Error', 'Please enter a habit name');
      return;
    }

    const newHabit = {
      id: Date.now(), // Simple ID generation
      title: habitName.trim(),
      emoji: selectedEmoji,
      completed: false,
      createdAt: new Date().toISOString(),
    };

    onSave && onSave(newHabit);
    navigation.goBack();
  };

  const handleCancel = () => {
    if (habitName.trim() || selectedEmoji) {
      Alert.alert(
        'Discard Changes?',
        'Are you sure you want to go back without saving?',
        [
          { text: 'Keep Editing', style: 'cancel' },
          { text: 'Discard', style: 'destructive', onPress: () => navigation.goBack() },
        ]
      );
    } else {
      navigation.goBack();
    }
  };

  return (
    <KeyboardAvoidingView 
      style={styles.container} 
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.header}>
          <TouchableOpacity onPress={handleCancel} style={styles.cancelButton}>
            <Ionicons name="close" size={24} color="#666" />
          </TouchableOpacity>
          <Text style={styles.title}>New Habit</Text>
          <TouchableOpacity 
            onPress={handleSave} 
            style={[styles.saveButton, !habitName.trim() && styles.saveButtonDisabled]}
          >
            <Text style={[styles.saveButtonText, !habitName.trim() && styles.saveButtonTextDisabled]}>
              Save
            </Text>
          </TouchableOpacity>
        </View>

        <View style={styles.form}>
          <View style={styles.inputContainer}>
            <Text style={styles.label}>Habit Name</Text>
            <TextInput
              style={styles.input}
              value={habitName}
              onChangeText={setHabitName}
              placeholder="e.g. Drink 8 glasses of water"
              placeholderTextColor="#999"
              autoFocus
              returnKeyType="done"
              onSubmitEditing={handleSave}
            />
          </View>

          <View style={styles.inputContainer}>
            <Text style={styles.label}>Emoji (Optional)</Text>
            <TouchableOpacity 
              style={styles.emojiSelector}
              onPress={() => setShowEmojiPicker(!showEmojiPicker)}
            >
              <Text style={styles.emojiDisplay}>
                {selectedEmoji || '😊'}
              </Text>
              <Text style={styles.emojiSelectorText}>
                {selectedEmoji ? 'Change emoji' : 'Add emoji'}
              </Text>
              <Ionicons name="chevron-down" size={16} color="#666" />
            </TouchableOpacity>
          </View>

          <EmojiPicker
            visible={showEmojiPicker}
            selectedEmoji={selectedEmoji}
            onEmojiSelect={(emoji) => {
              setSelectedEmoji(emoji);
              setShowEmojiPicker(false);
            }}
          />

          <View style={styles.infoContainer}>
            <View style={styles.infoItem}>
              <Ionicons name="calendar" size={20} color="#4CAF50" />
              <Text style={styles.infoText}>Daily habit</Text>
            </View>
            <Text style={styles.infoSubtext}>
              This habit will appear every day. Future updates will allow custom schedules.
            </Text>
          </View>

          <View style={styles.examplesContainer}>
            <Text style={styles.examplesTitle}>Popular habits:</Text>
            {[
              'Drink 8 glasses of water',
              'Exercise for 30 minutes',
              'Read for 20 minutes',
              'Meditate for 10 minutes',
              'Take vitamins',
              'Write in journal',
            ].map((example, index) => (
              <TouchableOpacity
                key={index}
                style={styles.exampleItem}
                onPress={() => setHabitName(example)}
              >
                <Text style={styles.exampleText}>{example}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  scrollContent: {
    flexGrow: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    paddingTop: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  cancelButton: {
    padding: 8,
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1a1a1a',
    fontFamily: 'Inter-SemiBold',
  },
  saveButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: '#111111',
    borderRadius: 8,
  },
  saveButtonDisabled: {
    backgroundColor: '#e0e0e0',
  },
  saveButtonText: {
    color: 'white',
    fontWeight: '600',
    fontSize: 16,
    fontFamily: 'Inter-SemiBold',
  },
  saveButtonTextDisabled: {
    color: '#999',
  },
  form: {
    padding: 20,
  },
  inputContainer: {
    marginBottom: 24,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1a1a1a',
    marginBottom: 8,
    fontFamily: 'Inter-SemiBold',
  },
  input: {
    borderWidth: 1,
    borderColor: '#e0e0e0',
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    fontFamily: 'Inter-Regular',
    backgroundColor: '#f8f9fa',
  },
  infoContainer: {
    backgroundColor: '#f0f9ff',
    padding: 16,
    borderRadius: 12,
    marginBottom: 24,
  },
  infoItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  infoText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1a1a1a',
    marginLeft: 8,
    fontFamily: 'Inter-SemiBold',
  },
  infoSubtext: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
    fontFamily: 'Inter-Regular',
  },
  examplesContainer: {
    marginTop: 8,
  },
  examplesTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1a1a1a',
    marginBottom: 12,
    fontFamily: 'Inter-SemiBold',
  },
  exampleItem: {
    backgroundColor: '#f8f9fa',
    padding: 12,
    borderRadius: 8,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  exampleText: {
    fontSize: 14,
    color: '#666',
    fontFamily: 'Inter-Regular',
  },
  emojiSelector: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#e0e0e0',
    borderRadius: 12,
    padding: 16,
    backgroundColor: '#f8f9fa',
  },
  emojiDisplay: {
    fontSize: 24,
    marginRight: 12,
  },
  emojiSelectorText: {
    flex: 1,
    fontSize: 16,
    color: '#666',
    fontFamily: 'Inter-Regular',
  },
});

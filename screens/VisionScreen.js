import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { generateHabitsFromVision } from '../utils/habitGenerator';

export default function VisionScreen({ navigation }) {
  const [vision, setVision] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);

  const handleGenerateHabits = async () => {
    if (!vision.trim()) {
      Alert.alert('Please enter your vision', 'Tell us who you want to be in a year!');
      return;
    }

    setIsGenerating(true);
    try {
      const habits = await generateHabitsFromVision(vision);
      
      // Navigate to review screen with generated habits
      navigation.navigate('ReviewHabits', { 
        generatedHabits: habits,
        originalVision: vision 
      });
    } catch (error) {
      Alert.alert('Error', 'Failed to generate habits. Please try again.');
      console.error('Error generating habits:', error);
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity 
          onPress={() => navigation.goBack()}
          style={styles.backButton}
        >
          <Ionicons name="arrow-back" size={24} color="#111111" />
        </TouchableOpacity>
        <Text style={styles.title}>Your Vision</Text>
      </View>

      <View style={styles.content}>
        <Text style={styles.question}>
          Who do you want to be in a year?
        </Text>
        
        <Text style={styles.subtitle}>
          Describe your ideal future self - your goals, skills, lifestyle, or mindset you want to develop.
        </Text>

        <TextInput
          style={styles.textInput}
          multiline
          numberOfLines={8}
          placeholder="Example: I want to be someone who is physically fit, reads regularly, speaks Spanish fluently, and has a consistent morning routine that sets me up for productive days..."
          placeholderTextColor="#999"
          value={vision}
          onChangeText={setVision}
          textAlignVertical="top"
        />

        <TouchableOpacity
          style={[styles.generateButton, (!vision.trim() || isGenerating) && styles.buttonDisabled]}
          onPress={handleGenerateHabits}
          disabled={!vision.trim() || isGenerating}
        >
          {isGenerating ? (
            <View style={styles.loadingContainer}>
              <ActivityIndicator color="white" size="small" />
              <Text style={styles.buttonText}>Generating Habits...</Text>
            </View>
          ) : (
            <>
              <Ionicons name="sparkles" size={20} color="white" />
              <Text style={styles.buttonText}>Generate My Habits</Text>
            </>
          )}
        </TouchableOpacity>

        <View style={styles.exampleContainer}>
          <Text style={styles.exampleTitle}>💡 Examples to inspire you:</Text>
          <Text style={styles.exampleText}>
            • "I want to be confident, healthy, and bilingual"
          </Text>
          <Text style={styles.exampleText}>
            • "I want to be a skilled developer who reads books daily"
          </Text>
          <Text style={styles.exampleText}>
            • "I want to be calm, organized, and financially responsible"
          </Text>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'white',
    paddingTop: 50,
    paddingBottom: 16,
    paddingHorizontal: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 3,
  },
  backButton: {
    marginRight: 16,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#111111',
    fontFamily: 'Inter-Bold',
  },
  content: {
    padding: 20,
  },
  question: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#111111',
    marginBottom: 12,
    fontFamily: 'Inter-Bold',
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
    marginBottom: 32,
    lineHeight: 24,
    textAlign: 'center',
    fontFamily: 'Inter-Regular',
  },
  textInput: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    fontFamily: 'Inter-Regular',
    borderWidth: 1,
    borderColor: '#e0e0e0',
    minHeight: 150,
    marginBottom: 24,
  },
  generateButton: {
    backgroundColor: '#111111',
    borderRadius: 12,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 32,
  },
  buttonDisabled: {
    backgroundColor: '#ccc',
  },
  loadingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  buttonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
    fontFamily: 'Inter-SemiBold',
  },
  exampleContainer: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
  },
  exampleTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111111',
    marginBottom: 12,
    fontFamily: 'Inter-SemiBold',
  },
  exampleText: {
    fontSize: 14,
    color: '#666',
    marginBottom: 8,
    fontFamily: 'Inter-Regular',
  },
});

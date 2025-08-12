import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { clearAllData } from '../utils/storage';
import { useNavigation } from '@react-navigation/native';

export default function SettingsScreen() {
  const navigation = useNavigation();
  const [isResetting, setIsResetting] = useState(false);

  const handleResetData = () => {
    Alert.alert(
      "Reset All Data",
      "Are you sure you want to delete all your habits and progress? This action cannot be undone.",
      [
        {
          text: "Cancel",
          style: "cancel"
        },
        {
          text: "Reset",
          style: "destructive",
          onPress: confirmReset
        }
      ]
    );
  };

  const confirmReset = () => {
    Alert.alert(
      "Final Confirmation",
      "This will permanently delete:\n\n• All your habits\n• All progress history\n• All completion data\n\nAre you absolutely sure?",
      [
        {
          text: "Cancel",
          style: "cancel"
        },
        {
          text: "Yes, Delete Everything",
          style: "destructive",
          onPress: performReset
        }
      ]
    );
  };

  const performReset = async () => {
    try {
      setIsResetting(true);
      await clearAllData();
      
      Alert.alert(
        "Data Reset Complete",
        "All data has been cleared. The app will restart with default habits.",
        [
          {
            text: "OK",
            onPress: () => {
              // Force app reload by clearing state
              // The app will naturally reload default habits when screens refresh
            }
          }
        ]
      );
    } catch (error) {
      console.error('Error resetting data:', error);
      Alert.alert(
        "Reset Failed",
        "There was an error clearing your data. Please try again.",
        [{ text: "OK" }]
      );
    } finally {
      setIsResetting(false);
    }
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Settings</Text>
        <Text style={styles.subtitle}>Customize your experience</Text>
      </View>
      
      <View style={styles.content}>
        {/* AI Assistant Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>AI Assistant</Text>
          
          <TouchableOpacity 
            style={[styles.settingItem, styles.featureItem]}
            onPress={() => navigation.navigate('Vision')}
            activeOpacity={0.7}
          >
            <View style={[styles.settingIcon, styles.featureIcon]}>
              <Ionicons name="sparkles" size={20} color="#fff" />
            </View>
            <View style={styles.settingContent}>
              <Text style={styles.settingTitle}>Create Habits from Vision</Text>
              <Text style={styles.settingDescription}>
                Tell us who you want to be, and AI will suggest daily habits
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={16} color="#666" />
          </TouchableOpacity>
        </View>

        {/* Data Management Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Data Management</Text>
          
          <TouchableOpacity 
            style={[styles.settingItem, styles.dangerItem]}
            onPress={handleResetData}
            disabled={isResetting}
            activeOpacity={0.7}
          >
            <View style={[styles.settingIcon, styles.dangerIcon]}>
              {isResetting ? (
                <ActivityIndicator size="small" color="#fff" />
              ) : (
                <Ionicons name="trash-outline" size={20} color="#fff" />
              )}
            </View>
            <View style={styles.settingContent}>
              <Text style={styles.settingTitle}>Reset All Data</Text>
              <Text style={styles.settingDescription}>
                Clear all habits, progress, and history
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={16} color="#666" />
          </TouchableOpacity>
        </View>

        {/* Future Settings Sections */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Coming Soon</Text>
          
          <View style={[styles.settingItem, styles.disabledItem]}>
            <View style={[styles.settingIcon, styles.disabledIcon]}>
              <Ionicons name="notifications-outline" size={20} color="#ccc" />
            </View>
            <View style={styles.settingContent}>
              <Text style={[styles.settingTitle, styles.disabledText]}>Notifications</Text>
              <Text style={[styles.settingDescription, styles.disabledText]}>
                Daily reminders and achievements
              </Text>
            </View>
          </View>

          <View style={[styles.settingItem, styles.disabledItem]}>
            <View style={[styles.settingIcon, styles.disabledIcon]}>
              <Ionicons name="color-palette-outline" size={20} color="#ccc" />
            </View>
            <View style={styles.settingContent}>
              <Text style={[styles.settingTitle, styles.disabledText]}>Themes</Text>
              <Text style={[styles.settingDescription, styles.disabledText]}>
                Dark mode and color customization
              </Text>
            </View>
          </View>

          <View style={[styles.settingItem, styles.disabledItem]}>
            <View style={[styles.settingIcon, styles.disabledIcon]}>
              <Ionicons name="download-outline" size={20} color="#ccc" />
            </View>
            <View style={styles.settingContent}>
              <Text style={[styles.settingTitle, styles.disabledText]}>Export Data</Text>
              <Text style={[styles.settingDescription, styles.disabledText]}>
                Backup your habits and progress
              </Text>
            </View>
          </View>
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
    backgroundColor: 'white',
    padding: 20,
    paddingTop: 10,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 2,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#1a1a1a',
    fontFamily: 'Inter-Bold',
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
    marginTop: 4,
    fontFamily: 'Inter-Regular',
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
  },
  section: {
    marginBottom: 32,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1a1a1a',
    marginBottom: 12,
    fontFamily: 'Inter-SemiBold',
  },
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'white',
    padding: 16,
    borderRadius: 12,
    marginBottom: 8,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  settingIcon: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: '#007AFF',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  settingContent: {
    flex: 1,
  },
  settingTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1a1a1a',
    fontFamily: 'Inter-SemiBold',
  },
  settingDescription: {
    fontSize: 14,
    color: '#666',
    marginTop: 2,
    fontFamily: 'Inter-Regular',
  },
  dangerItem: {
    borderWidth: 1,
    borderColor: '#ffebee',
    backgroundColor: '#fff5f5',
  },
  dangerIcon: {
    backgroundColor: '#f44336',
  },
  featureItem: {
    borderWidth: 1,
    borderColor: '#f0f9ff',
    backgroundColor: '#fafffe',
  },
  featureIcon: {
    backgroundColor: '#111111',
  },
  disabledItem: {
    opacity: 0.6,
  },
  disabledIcon: {
    backgroundColor: '#e0e0e0',
  },
  disabledText: {
    color: '#ccc',
  },
});

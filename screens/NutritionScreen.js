import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  ScrollView,
  ActivityIndicator,
  Platform,
  Linking,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import * as MediaLibrary from 'expo-media-library';
import { useFocusEffect } from '@react-navigation/native';
import NutritionCard from '../components/NutritionCard';
import { analyzeFoodImage, getDemoNutritionAnalysis, getDailyNutritionGoals, calculateNutritionPercentages } from '../utils/nutritionAI';
import { saveNutritionEntry, loadNutritionForDate, getNutritionTotalsForDate } from '../utils/nutritionStorage';

const NutritionScreen = ({ navigation }) => {
  const [hasPermission, setHasPermission] = useState(null);
  const [imageUri, setImageUri] = useState(null);
  const [nutritionData, setNutritionData] = useState(null);
  const [nutritionPercentages, setNutritionPercentages] = useState(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [dailyGoals] = useState(getDailyNutritionGoals());
  const [recentEntries, setRecentEntries] = useState([]);
  const [todayTotals, setTodayTotals] = useState(null);

  // Request permissions when screen is focused
  useFocusEffect(
    React.useCallback(() => {
      requestPermissions();
      loadTodayData();
    }, [])
  );

  const loadTodayData = async () => {
    try {
      const today = new Date();
      const entries = await loadNutritionForDate(today);
      const totals = await getNutritionTotalsForDate(today);
      
      setRecentEntries(entries.slice(-3)); // Show last 3 entries
      setTodayTotals(totals);
    } catch (error) {
      console.error('Error loading today data:', error);
    }
  };

  const requestPermissions = async () => {
    try {
      const cameraStatus = await ImagePicker.requestCameraPermissionsAsync();
      const mediaLibraryStatus = await MediaLibrary.requestPermissionsAsync();
      
      setHasPermission(
        cameraStatus.status === 'granted' && mediaLibraryStatus.status === 'granted'
      );
    } catch (error) {
      console.error('Error requesting permissions:', error);
      setHasPermission(false);
    }
  };

  const takePhoto = async () => {
    if (!hasPermission) {
      Alert.alert(
        'Permissions Required',
        'Camera and photo library access are required to analyze food images.',
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Open Settings', onPress: () => Linking.openSettings() }
        ]
      );
      return;
    }

    try {
      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0]) {
        const imageUri = result.assets[0].uri;
        setImageUri(imageUri);
        analyzeImage(imageUri);
      }
    } catch (error) {
      console.error('Error taking photo:', error);
      Alert.alert('Error', 'Failed to take photo. Please try again.');
    }
  };

  const pickFromLibrary = async () => {
    if (!hasPermission) {
      Alert.alert(
        'Permissions Required',
        'Photo library access is required to analyze food images.',
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Open Settings', onPress: () => Linking.openSettings() }
        ]
      );
      return;
    }

    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0]) {
        const imageUri = result.assets[0].uri;
        setImageUri(imageUri);
        analyzeImage(imageUri);
      }
    } catch (error) {
      console.error('Error picking image:', error);
      Alert.alert('Error', 'Failed to select image. Please try again.');
    }
  };

  const analyzeImage = async (uri) => {
    setIsAnalyzing(true);
    setNutritionData(null);
    setNutritionPercentages(null);

    try {
      // Try real API first, fall back to demo if it fails
      console.log('Attempting OpenAI API analysis...');
      let analysis = await analyzeFoodImage(uri);
      
      if (!analysis.success) {
        console.log('❌ OpenAI API failed:', analysis.error);
        console.log('🔄 Falling back to demo analysis...');
        analysis = getDemoNutritionAnalysis(uri);
      } else {
        console.log('✅ OpenAI API analysis successful!');
      }

      if (analysis.success) {
        setNutritionData(analysis.data);
        
        // Calculate percentages based on daily goals
        const percentages = calculateNutritionPercentages(analysis.data, dailyGoals);
        setNutritionPercentages(percentages);
      } else {
        Alert.alert('Analysis Failed', analysis.error || 'Could not analyze the image. Please try again.');
      }
    } catch (error) {
      console.error('Error during analysis:', error);
      Alert.alert('Error', 'Something went wrong during analysis. Please try again.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleSaveNutrition = async () => {
    if (!nutritionData) return;
    
    try {
      await saveNutritionEntry(new Date(), nutritionData);
      loadTodayData(); // Refresh today's data
      Alert.alert(
        'Saved!',
        'Nutrition data has been added to your daily log.',
        [{ text: 'OK', onPress: resetScreen }]
      );
    } catch (error) {
      console.error('Error saving nutrition entry:', error);
      Alert.alert(
        'Error',
        'Failed to save nutrition data. Please try again.',
        [{ text: 'OK' }]
      );
    }
  };

  const resetScreen = () => {
    setImageUri(null);
    setNutritionData(null);
    setNutritionPercentages(null);
  };

  const CameraPlaceholder = () => (
    <View style={styles.cameraPlaceholder}>
      <Ionicons name="camera" size={80} color="#ccc" />
      <Text style={styles.placeholderText}>Take a photo of your food</Text>
      <Text style={styles.placeholderSubtext}>
        Get instant nutrition analysis with AI
      </Text>
    </View>
  );

  const AnalyzingOverlay = () => (
    <View style={styles.analyzingOverlay}>
      <ActivityIndicator size="large" color="#111111" />
      <Text style={styles.analyzingText}>Analyzing nutrition...</Text>
      <Text style={styles.analyzingSubtext}>This may take a few seconds</Text>
    </View>
  );

  if (hasPermission === null) {
    return (
      <View style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#111111" />
          <Text style={styles.loadingText}>Setting up camera...</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Nutrition Tracker</Text>
        <Text style={styles.subtitle}>AI-powered food analysis</Text>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Camera Section */}
        {!imageUri ? (
          <View style={styles.cameraSection}>
            <CameraPlaceholder />
            
            <View style={styles.buttonContainer}>
              <TouchableOpacity 
                style={styles.cameraButton} 
                onPress={takePhoto}
                disabled={!hasPermission}
              >
                <Ionicons name="camera" size={24} color="white" />
                <Text style={styles.buttonText}>Take Photo</Text>
              </TouchableOpacity>
              
              <TouchableOpacity 
                style={styles.libraryButton} 
                onPress={pickFromLibrary}
                disabled={!hasPermission}
              >
                <Ionicons name="images" size={24} color="#111111" />
                <Text style={styles.libraryButtonText}>Choose from Library</Text>
              </TouchableOpacity>
            </View>

            {!hasPermission && (
              <View style={styles.permissionWarning}>
                <Ionicons name="warning" size={20} color="#e74c3c" />
                <Text style={styles.permissionText}>
                  Camera permission required for food analysis
                </Text>
              </View>
            )}
          </View>
        ) : (
          /* Results Section */
          <View style={styles.resultsSection}>
            {isAnalyzing && <AnalyzingOverlay />}
            
            {nutritionData && !isAnalyzing && (
              <NutritionCard
                nutrition={nutritionData}
                percentages={nutritionPercentages}
                imageUri={imageUri}
                onSave={handleSaveNutrition}
                onRetake={resetScreen}
                isLoading={isAnalyzing}
              />
            )}
          </View>
        )}

        {/* Today's Summary */}
        {todayTotals && todayTotals.count > 0 && (
          <View style={styles.summarySection}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Today's Summary</Text>
              <TouchableOpacity 
                style={styles.viewAllButton}
                onPress={() => navigation.navigate('FoodLog')}
              >
                <Text style={styles.viewAllText}>View All</Text>
                <Ionicons name="chevron-forward" size={16} color="#111111" />
              </TouchableOpacity>
            </View>
            
            <View style={styles.summaryCard}>
              <Text style={styles.summarySubtitle}>{todayTotals.count} food entries</Text>
              <View style={styles.macroGrid}>
                <View style={styles.macroItem}>
                  <Text style={styles.macroValue}>{todayTotals.calories}</Text>
                  <Text style={styles.macroLabel}>Calories</Text>
                </View>
                <View style={styles.macroItem}>
                  <Text style={styles.macroValue}>{todayTotals.protein}g</Text>
                  <Text style={styles.macroLabel}>Protein</Text>
                </View>
                <View style={styles.macroItem}>
                  <Text style={styles.macroValue}>{todayTotals.carbs}g</Text>
                  <Text style={styles.macroLabel}>Carbs</Text>
                </View>
                <View style={styles.macroItem}>
                  <Text style={styles.macroValue}>{todayTotals.fat}g</Text>
                  <Text style={styles.macroLabel}>Fat</Text>
                </View>
              </View>
            </View>
          </View>
        )}

        {/* Recent Entries */}
        {recentEntries.length > 0 && (
          <View style={styles.recentSection}>
            <Text style={styles.sectionTitle}>Recent Entries</Text>
            {recentEntries.map((entry, index) => (
              <View key={entry.id} style={styles.recentEntryCard}>
                <View style={styles.recentEntryHeader}>
                  <Text style={styles.recentEntryName}>{entry.name}</Text>
                  <Text style={styles.recentEntryTime}>
                    {new Date(entry.timestamp).toLocaleTimeString('en-US', {
                      hour: 'numeric',
                      minute: '2-digit',
                      hour12: true,
                    })}
                  </Text>
                </View>
                <View style={styles.recentEntryNutrition}>
                  <Text style={styles.recentNutritionText}>
                    {entry.calories} cal • {entry.protein}g protein • {entry.carbs}g carbs
                  </Text>
                </View>
              </View>
            ))}
          </View>
        )}

        {/* Daily Goals Info */}
        <View style={styles.goalsSection}>
          <Text style={styles.goalsSectionTitle}>Your Daily Goals</Text>
          <View style={styles.goalsGrid}>
            <View style={styles.goalItem}>
              <Text style={styles.goalValue}>{dailyGoals.calories}</Text>
              <Text style={styles.goalLabel}>Calories</Text>
            </View>
            <View style={styles.goalItem}>
              <Text style={styles.goalValue}>{dailyGoals.protein}g</Text>
              <Text style={styles.goalLabel}>Protein</Text>
            </View>
            <View style={styles.goalItem}>
              <Text style={styles.goalValue}>{dailyGoals.carbs}g</Text>
              <Text style={styles.goalLabel}>Carbs</Text>
            </View>
            <View style={styles.goalItem}>
              <Text style={styles.goalValue}>{dailyGoals.fat}g</Text>
              <Text style={styles.goalLabel}>Fat</Text>
            </View>
          </View>
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  header: {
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
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#111111',
    fontFamily: 'Inter-Bold',
  },
  subtitle: {
    fontSize: 14,
    color: '#666',
    marginTop: 4,
    fontFamily: 'Inter-Regular',
  },
  content: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#666',
    fontFamily: 'Inter-Regular',
  },
  cameraSection: {
    padding: 16,
  },
  cameraPlaceholder: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 40,
    alignItems: 'center',
    marginBottom: 16,
    borderWidth: 2,
    borderColor: '#e0e0e0',
    borderStyle: 'dashed',
  },
  placeholderText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginTop: 16,
    fontFamily: 'Inter-SemiBold',
  },
  placeholderSubtext: {
    fontSize: 14,
    color: '#666',
    marginTop: 8,
    textAlign: 'center',
    fontFamily: 'Inter-Regular',
  },
  buttonContainer: {
    gap: 12,
  },
  cameraButton: {
    backgroundColor: '#111111',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    borderRadius: 12,
    gap: 8,
  },
  buttonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
    fontFamily: 'Inter-SemiBold',
  },
  libraryButton: {
    backgroundColor: 'white',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#111111',
    gap: 8,
  },
  libraryButtonText: {
    color: '#111111',
    fontSize: 16,
    fontWeight: '600',
    fontFamily: 'Inter-SemiBold',
  },
  permissionWarning: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fef2f2',
    padding: 12,
    borderRadius: 8,
    marginTop: 16,
    gap: 8,
  },
  permissionText: {
    color: '#e74c3c',
    fontSize: 14,
    flex: 1,
    fontFamily: 'Inter-Regular',
  },
  resultsSection: {
    position: 'relative',
  },
  analyzingOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(255,255,255,0.95)',
    zIndex: 10,
    justifyContent: 'center',
    alignItems: 'center',
    margin: 16,
    borderRadius: 12,
  },
  analyzingText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111111',
    marginTop: 16,
    fontFamily: 'Inter-SemiBold',
  },
  analyzingSubtext: {
    fontSize: 14,
    color: '#666',
    marginTop: 8,
    fontFamily: 'Inter-Regular',
  },
  goalsSection: {
    margin: 16,
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
  },
  goalsSectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111111',
    marginBottom: 16,
    fontFamily: 'Inter-SemiBold',
  },
  goalsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  goalItem: {
    alignItems: 'center',
    flex: 1,
  },
  goalValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#111111',
    fontFamily: 'Inter-Bold',
  },
  goalLabel: {
    fontSize: 12,
    color: '#666',
    marginTop: 4,
    fontFamily: 'Inter-Regular',
  },
  summarySection: {
    margin: 16,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111111',
    fontFamily: 'Inter-SemiBold',
  },
  viewAllButton: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  viewAllText: {
    fontSize: 14,
    color: '#111111',
    marginRight: 4,
    fontFamily: 'Inter-Medium',
  },
  summaryCard: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  summarySubtitle: {
    fontSize: 14,
    color: '#666',
    marginBottom: 12,
    fontFamily: 'Inter-Regular',
  },
  macroGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  macroItem: {
    alignItems: 'center',
    flex: 1,
  },
  macroValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#111111',
    fontFamily: 'Inter-Bold',
  },
  macroLabel: {
    fontSize: 12,
    color: '#666',
    marginTop: 2,
    fontFamily: 'Inter-Regular',
  },
  recentSection: {
    margin: 16,
  },
  recentEntryCard: {
    backgroundColor: 'white',
    borderRadius: 8,
    padding: 12,
    marginBottom: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  recentEntryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  recentEntryName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#111111',
    flex: 1,
    fontFamily: 'Inter-SemiBold',
  },
  recentEntryTime: {
    fontSize: 12,
    color: '#666',
    fontFamily: 'Inter-Regular',
  },
  recentEntryNutrition: {
    marginTop: 4,
  },
  recentNutritionText: {
    fontSize: 12,
    color: '#999',
    fontFamily: 'Inter-Regular',
  },
});

export default NutritionScreen;

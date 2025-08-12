import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import BiomarkerCard from '../components/BiomarkerCard';
import HealthInsights from '../components/HealthInsights';
import { generateHealthInsights } from '../utils/healthInsightsAI';

export default function DiagnosticReportScreen({ navigation }) {
  const [activeTab, setActiveTab] = useState('summary');
  const [healthInsights, setHealthInsights] = useState(null);
  const [isGeneratingInsights, setIsGeneratingInsights] = useState(false);

  // Comprehensive biomarker data organized by category
  const biomarkerCategories = {
    'Body Composition': [
      { id: 1, title: 'BMI', value: '23.2', unit: 'kg/m²', currentValue: 75, category: 'Body Composition', date: '2024-01-15', ranges: { optimal: [70, 100], normal: [40, 70], suboptimal: [0, 40] } },
      { id: 2, title: 'Waist Height Ratio', value: '0.48', unit: '', currentValue: 85, category: 'Body Composition', date: '2024-01-15', ranges: { optimal: [70, 100], normal: [40, 70], suboptimal: [0, 40] } },
    ],
    'Blood Sugar & Metabolism': [
      { id: 3, title: 'HbA1c', value: '5.2', unit: '%', currentValue: 80, category: 'Blood Sugar', date: '2024-01-15', ranges: { optimal: [70, 100], normal: [40, 70], suboptimal: [0, 40] } },
    ],
    'Thyroid Function': [
      { id: 4, title: 'TSH', value: '2.1', unit: 'mIU/L', currentValue: 60, category: 'Thyroid', date: '2024-01-15', ranges: { optimal: [70, 100], normal: [40, 70], suboptimal: [0, 40] } },
      { id: 5, title: 'FT3', value: '3.2', unit: 'pg/mL', currentValue: 75, category: 'Thyroid', date: '2024-01-15', ranges: { optimal: [70, 100], normal: [40, 70], suboptimal: [0, 40] } },
      { id: 6, title: 'FT4', value: '1.4', unit: 'ng/dL', currentValue: 85, category: 'Thyroid', date: '2024-01-15', ranges: { optimal: [70, 100], normal: [40, 70], suboptimal: [0, 40] } },
    ],
    'Liver Function': [
      { id: 7, title: 'Albumin', value: '4.2', unit: 'g/dL', currentValue: 80, category: 'Liver', date: '2024-01-15', ranges: { optimal: [70, 100], normal: [40, 70], suboptimal: [0, 40] } },
      { id: 8, title: 'GGT', value: '28', unit: 'U/L', currentValue: 65, category: 'Liver', date: '2024-01-15', ranges: { optimal: [70, 100], normal: [40, 70], suboptimal: [0, 40] } },
      { id: 9, title: 'AST', value: '22', unit: 'U/L', currentValue: 75, category: 'Liver', date: '2024-01-15', ranges: { optimal: [70, 100], normal: [40, 70], suboptimal: [0, 40] } },
      { id: 10, title: 'ALT', value: '18', unit: 'U/L', currentValue: 85, category: 'Liver', date: '2024-01-15', ranges: { optimal: [70, 100], normal: [40, 70], suboptimal: [0, 40] } },
      { id: 11, title: 'ALP', value: '68', unit: 'U/L', currentValue: 70, category: 'Liver', date: '2024-01-15', ranges: { optimal: [70, 100], normal: [40, 70], suboptimal: [0, 40] } },
    ],
    'Kidney Function': [
      { id: 12, title: 'Urea', value: '42', unit: 'mg/dL', currentValue: 60, category: 'Kidney', date: '2024-01-15', ranges: { optimal: [70, 100], normal: [40, 70], suboptimal: [0, 40] } },
      { id: 13, title: 'Uric Acid', value: '5.8', unit: 'mg/dL', currentValue: 55, category: 'Kidney', date: '2024-01-15', ranges: { optimal: [70, 100], normal: [40, 70], suboptimal: [0, 40] } },
      { id: 14, title: 'Creatinine', value: '0.9', unit: 'mg/dL', currentValue: 80, category: 'Kidney', date: '2024-01-15', ranges: { optimal: [70, 100], normal: [40, 70], suboptimal: [0, 40] } },
      { id: 15, title: 'eGFR', value: '95', unit: 'mL/min', currentValue: 90, category: 'Kidney', date: '2024-01-15', ranges: { optimal: [70, 100], normal: [40, 70], suboptimal: [0, 40] } },
    ],
    'Cardiovascular': [
      { id: 16, title: 'LDL', value: '98', unit: 'mg/dL', currentValue: 45, category: 'Cardiovascular', date: '2024-01-15', ranges: { optimal: [0, 30], normal: [30, 60], suboptimal: [60, 100] } },
      { id: 17, title: 'HDL', value: '65', unit: 'mg/dL', currentValue: 85, category: 'Cardiovascular', date: '2024-01-15', ranges: { optimal: [70, 100], normal: [40, 70], suboptimal: [0, 40] } },
      { id: 18, title: 'Triglycerides', value: '85', unit: 'mg/dL', currentValue: 80, category: 'Cardiovascular', date: '2024-01-15', ranges: { optimal: [70, 100], normal: [40, 70], suboptimal: [0, 40] } },
      { id: 19, title: 'Total Cholesterol', value: '185', unit: 'mg/dL', currentValue: 65, category: 'Cardiovascular', date: '2024-01-15', ranges: { optimal: [0, 40], normal: [40, 70], suboptimal: [70, 100] } },
      { id: 20, title: 'Total/HDL Ratio', value: '2.8', unit: '', currentValue: 75, category: 'Cardiovascular', date: '2024-01-15', ranges: { optimal: [70, 100], normal: [40, 70], suboptimal: [0, 40] } },
      { id: 21, title: 'ApoB', value: '85', unit: 'mg/dL', currentValue: 60, category: 'Cardiovascular', date: '2024-01-15', ranges: { optimal: [70, 100], normal: [40, 70], suboptimal: [0, 40] } },
      { id: 22, title: 'VO2 Max', value: '45', unit: 'mL/kg/min', currentValue: 75, category: 'Cardiovascular', date: '2024-01-15', ranges: { optimal: [70, 100], normal: [40, 70], suboptimal: [0, 40] } },
      { id: 23, title: 'RHR', value: '58', unit: 'bpm', currentValue: 85, category: 'Cardiovascular', date: '2024-01-15', ranges: { optimal: [70, 100], normal: [40, 70], suboptimal: [0, 40] } },
      { id: 24, title: 'hs-CRP', value: '1.2', unit: 'mg/L', currentValue: 65, category: 'Cardiovascular', date: '2024-01-15', ranges: { optimal: [70, 100], normal: [40, 70], suboptimal: [0, 40] } },
      { id: 25, title: 'Blood Pressure', value: '118/78', unit: 'mmHg', currentValue: 80, category: 'Cardiovascular', date: '2024-01-15', ranges: { optimal: [70, 100], normal: [40, 70], suboptimal: [0, 40] } },
    ],
    'Hormones': [
      { id: 26, title: 'Estradiol', value: '32', unit: 'pg/mL', currentValue: 60, category: 'Hormones', date: '2024-01-15', ranges: { optimal: [70, 100], normal: [40, 70], suboptimal: [0, 40] } },
      { id: 27, title: 'FSH', value: '6.2', unit: 'mIU/mL', currentValue: 70, category: 'Hormones', date: '2024-01-15', ranges: { optimal: [70, 100], normal: [40, 70], suboptimal: [0, 40] } },
      { id: 28, title: 'LH', value: '4.8', unit: 'mIU/mL', currentValue: 75, category: 'Hormones', date: '2024-01-15', ranges: { optimal: [70, 100], normal: [40, 70], suboptimal: [0, 40] } },
      { id: 29, title: 'Progesterone', value: '2.4', unit: 'ng/mL', currentValue: 65, category: 'Hormones', date: '2024-01-15', ranges: { optimal: [70, 100], normal: [40, 70], suboptimal: [0, 40] } },
      { id: 30, title: 'Total Testosterone', value: '485', unit: 'ng/dL', currentValue: 70, category: 'Hormones', date: '2024-01-15', ranges: { optimal: [70, 100], normal: [40, 70], suboptimal: [0, 40] } },
      { id: 31, title: 'Free Testosterone', value: '12.8', unit: 'pg/mL', currentValue: 75, category: 'Hormones', date: '2024-01-15', ranges: { optimal: [70, 100], normal: [40, 70], suboptimal: [0, 40] } },
      { id: 32, title: 'DHEA-S', value: '285', unit: 'μg/dL', currentValue: 80, category: 'Hormones', date: '2024-01-15', ranges: { optimal: [70, 100], normal: [40, 70], suboptimal: [0, 40] } },
      { id: 33, title: 'Free Androgen Index', value: '45', unit: '', currentValue: 85, category: 'Hormones', date: '2024-01-15', ranges: { optimal: [70, 100], normal: [40, 70], suboptimal: [0, 40] } },
      { id: 34, title: 'SHBG', value: '28', unit: 'nmol/L', currentValue: 65, category: 'Hormones', date: '2024-01-15', ranges: { optimal: [70, 100], normal: [40, 70], suboptimal: [0, 40] } },
    ],
    'Physical Performance': [
      { id: 35, title: 'Maximal Reach', value: '78', unit: 'cm', currentValue: 75, category: 'Performance', date: '2024-01-15', ranges: { optimal: [70, 100], normal: [40, 70], suboptimal: [0, 40] } },
      { id: 36, title: 'Max Push-ups', value: '35', unit: 'reps', currentValue: 80, category: 'Performance', date: '2024-01-15', ranges: { optimal: [70, 100], normal: [40, 70], suboptimal: [0, 40] } },
      { id: 37, title: 'Max Squats', value: '45', unit: 'reps', currentValue: 75, category: 'Performance', date: '2024-01-15', ranges: { optimal: [70, 100], normal: [40, 70], suboptimal: [0, 40] } },
      { id: 38, title: 'Max Plank Time', value: '3:45', unit: 'min:sec', currentValue: 70, category: 'Performance', date: '2024-01-15', ranges: { optimal: [70, 100], normal: [40, 70], suboptimal: [0, 40] } },
      { id: 39, title: 'Max Sit-to-Stand', value: '28', unit: 'reps', currentValue: 85, category: 'Performance', date: '2024-01-15', ranges: { optimal: [70, 100], normal: [40, 70], suboptimal: [0, 40] } },
      { id: 40, title: 'Grip Strength', value: '42', unit: 'kg', currentValue: 75, category: 'Performance', date: '2024-01-15', ranges: { optimal: [70, 100], normal: [40, 70], suboptimal: [0, 40] } },
      { id: 41, title: 'CK (Creatine Kinase)', value: '125', unit: 'U/L', currentValue: 65, category: 'Performance', date: '2024-01-15', ranges: { optimal: [70, 100], normal: [40, 70], suboptimal: [0, 40] } },
    ],
    'Vitamins & Minerals': [
      { id: 42, title: 'Vitamin D', value: '32', unit: 'ng/mL', currentValue: 45, category: 'Vitamins', date: '2024-01-15', ranges: { optimal: [60, 100], normal: [30, 60], suboptimal: [0, 30] } },
      { id: 43, title: 'Ferritin', value: '18', unit: 'ng/mL', currentValue: 25, category: 'Vitamins', date: '2024-01-15', ranges: { optimal: [60, 100], normal: [30, 60], suboptimal: [0, 30] } },
      { id: 44, title: 'Vitamin B12', value: '650', unit: 'pg/mL', currentValue: 85, category: 'Vitamins', date: '2024-01-15', ranges: { optimal: [70, 100], normal: [40, 70], suboptimal: [0, 40] } },
      { id: 45, title: 'Calcium', value: '9.8', unit: 'mg/dL', currentValue: 75, category: 'Vitamins', date: '2024-01-15', ranges: { optimal: [70, 100], normal: [40, 70], suboptimal: [0, 40] } },
      { id: 46, title: 'Vitamin C', value: '1.2', unit: 'mg/dL', currentValue: 80, category: 'Vitamins', date: '2024-01-15', ranges: { optimal: [70, 100], normal: [40, 70], suboptimal: [0, 40] } },
      { id: 47, title: 'Folate', value: '12', unit: 'ng/mL', currentValue: 75, category: 'Vitamins', date: '2024-01-15', ranges: { optimal: [70, 100], normal: [40, 70], suboptimal: [0, 40] } },
    ],
    'Nutrition & Diet': [
      { id: 48, title: 'Calorie Intake', value: '2150', unit: 'kcal/day', currentValue: 75, category: 'Nutrition', date: '2024-01-15', ranges: { optimal: [70, 100], normal: [40, 70], suboptimal: [0, 40] } },
      { id: 49, title: 'Protein Intake', value: '125', unit: 'g/day', currentValue: 80, category: 'Nutrition', date: '2024-01-15', ranges: { optimal: [70, 100], normal: [40, 70], suboptimal: [0, 40] } },
      { id: 50, title: 'Fiber Intake', value: '28', unit: 'g/day', currentValue: 70, category: 'Nutrition', date: '2024-01-15', ranges: { optimal: [70, 100], normal: [40, 70], suboptimal: [0, 40] } },
      { id: 51, title: 'Meal Frequency', value: '4', unit: 'meals/day', currentValue: 75, category: 'Nutrition', date: '2024-01-15', ranges: { optimal: [70, 100], normal: [40, 70], suboptimal: [0, 40] } },
      { id: 52, title: 'Whole Foods Intake', value: '85', unit: '%', currentValue: 85, category: 'Nutrition', date: '2024-01-15', ranges: { optimal: [70, 100], normal: [40, 70], suboptimal: [0, 40] } },
      { id: 53, title: 'Alcohol Intake', value: '2', unit: 'drinks/week', currentValue: 80, category: 'Nutrition', date: '2024-01-15', ranges: { optimal: [70, 100], normal: [40, 70], suboptimal: [0, 40] } },
      { id: 54, title: 'Sugar Intake', value: '35', unit: 'g/day', currentValue: 65, category: 'Nutrition', date: '2024-01-15', ranges: { optimal: [70, 100], normal: [40, 70], suboptimal: [0, 40] } },
    ],
    'Activity & Fitness': [
      { id: 55, title: 'Daily Steps', value: '8,500', unit: 'steps', currentValue: 75, category: 'Activity', date: '2024-01-15', ranges: { optimal: [70, 100], normal: [40, 70], suboptimal: [0, 40] } },
      { id: 56, title: 'Weekly Active Minutes', value: '180', unit: 'minutes', currentValue: 80, category: 'Activity', date: '2024-01-15', ranges: { optimal: [70, 100], normal: [40, 70], suboptimal: [0, 40] } },
      { id: 57, title: 'Weekly Calories Burned', value: '2,400', unit: 'kcal', currentValue: 75, category: 'Activity', date: '2024-01-15', ranges: { optimal: [70, 100], normal: [40, 70], suboptimal: [0, 40] } },
      { id: 58, title: 'Activity Level', value: '7.5', unit: '/10', currentValue: 75, category: 'Activity', date: '2024-01-15', ranges: { optimal: [70, 100], normal: [40, 70], suboptimal: [0, 40] } },
      { id: 59, title: 'Cardio Activity', value: '3', unit: 'sessions/week', currentValue: 80, category: 'Activity', date: '2024-01-15', ranges: { optimal: [70, 100], normal: [40, 70], suboptimal: [0, 40] } },
      { id: 60, title: 'Strength Activity', value: '2', unit: 'sessions/week', currentValue: 70, category: 'Activity', date: '2024-01-15', ranges: { optimal: [70, 100], normal: [40, 70], suboptimal: [0, 40] } },
      { id: 61, title: 'Standing Hours', value: '6.5', unit: 'hours/day', currentValue: 65, category: 'Activity', date: '2024-01-15', ranges: { optimal: [70, 100], normal: [40, 70], suboptimal: [0, 40] } },
    ],
    'Sleep & Recovery': [
      { id: 62, title: 'Sleep Hours', value: '7.5', unit: 'hours/night', currentValue: 75, category: 'Sleep', date: '2024-01-15', ranges: { optimal: [70, 100], normal: [40, 70], suboptimal: [0, 40] } },
      { id: 63, title: 'Sleep Quality', value: '8.2', unit: '/10', currentValue: 80, category: 'Sleep', date: '2024-01-15', ranges: { optimal: [70, 100], normal: [40, 70], suboptimal: [0, 40] } },
      { id: 64, title: 'Sleep Phases', value: 'Good', unit: '', currentValue: 75, category: 'Sleep', date: '2024-01-15', ranges: { optimal: [70, 100], normal: [40, 70], suboptimal: [0, 40] } },
      { id: 65, title: 'Sleep Consistency', value: '85', unit: '%', currentValue: 85, category: 'Sleep', date: '2024-01-15', ranges: { optimal: [70, 100], normal: [40, 70], suboptimal: [0, 40] } },
      { id: 66, title: 'Sleep Hygiene', value: '7.8', unit: '/10', currentValue: 80, category: 'Sleep', date: '2024-01-15', ranges: { optimal: [70, 100], normal: [40, 70], suboptimal: [0, 40] } },
    ],
    'Digital Wellness': [
      { id: 67, title: 'Screen Time', value: '4.2', unit: 'hours/day', currentValue: 45, category: 'Digital', date: '2024-01-15', ranges: { optimal: [0, 30], normal: [30, 60], suboptimal: [60, 100] } },
      { id: 68, title: 'Phone Pickups', value: '85', unit: '/day', currentValue: 40, category: 'Digital', date: '2024-01-15', ranges: { optimal: [0, 30], normal: [30, 60], suboptimal: [60, 100] } },
    ],
    'Mental Health & Wellbeing': [
      { id: 69, title: 'Body Confidence', value: '7.5', unit: '/10', currentValue: 75, category: 'Mental', date: '2024-01-15', ranges: { optimal: [70, 100], normal: [40, 70], suboptimal: [0, 40] } },
      { id: 70, title: 'Hair Confidence', value: '8.0', unit: '/10', currentValue: 80, category: 'Mental', date: '2024-01-15', ranges: { optimal: [70, 100], normal: [40, 70], suboptimal: [0, 40] } },
      { id: 71, title: 'Skin Confidence', value: '6.8', unit: '/10', currentValue: 65, category: 'Mental', date: '2024-01-15', ranges: { optimal: [70, 100], normal: [40, 70], suboptimal: [0, 40] } },
      { id: 72, title: 'Mood', value: '7.2', unit: '/10', currentValue: 70, category: 'Mental', date: '2024-01-15', ranges: { optimal: [70, 100], normal: [40, 70], suboptimal: [0, 40] } },
      { id: 73, title: 'Anxiety Level', value: '3.5', unit: '/10', currentValue: 65, category: 'Mental', date: '2024-01-15', ranges: { optimal: [0, 30], normal: [30, 60], suboptimal: [60, 100] } },
      { id: 74, title: 'Stress Level', value: '4.2', unit: '/10', currentValue: 60, category: 'Mental', date: '2024-01-15', ranges: { optimal: [0, 30], normal: [30, 60], suboptimal: [60, 100] } },
      { id: 75, title: 'Mood Swings', value: '2.8', unit: '/10', currentValue: 70, category: 'Mental', date: '2024-01-15', ranges: { optimal: [0, 30], normal: [30, 60], suboptimal: [60, 100] } },
    ],
    'Cognitive Function': [
      { id: 76, title: 'Memory', value: '8.1', unit: '/10', currentValue: 80, category: 'Cognitive', date: '2024-01-15', ranges: { optimal: [70, 100], normal: [40, 70], suboptimal: [0, 40] } },
      { id: 77, title: 'Focus', value: '7.5', unit: '/10', currentValue: 75, category: 'Cognitive', date: '2024-01-15', ranges: { optimal: [70, 100], normal: [40, 70], suboptimal: [0, 40] } },
      { id: 78, title: 'Executive Function', value: '7.8', unit: '/10', currentValue: 80, category: 'Cognitive', date: '2024-01-15', ranges: { optimal: [70, 100], normal: [40, 70], suboptimal: [0, 40] } },
    ],
    'Sexual Health': [
      { id: 79, title: 'Libido', value: '7.0', unit: '/10', currentValue: 70, category: 'Sexual', date: '2024-01-15', ranges: { optimal: [70, 100], normal: [40, 70], suboptimal: [0, 40] } },
      { id: 80, title: 'Sexual Function', value: '8.2', unit: '/10', currentValue: 80, category: 'Sexual', date: '2024-01-15', ranges: { optimal: [70, 100], normal: [40, 70], suboptimal: [0, 40] } },
      { id: 81, title: 'Energy Level', value: '7.5', unit: '/10', currentValue: 75, category: 'Energy', date: '2024-01-15', ranges: { optimal: [70, 100], normal: [40, 70], suboptimal: [0, 40] } },
    ]
  };

  // Flatten all biomarkers for overall calculations
  const allBiomarkers = Object.values(biomarkerCategories).flat();

  const getOverallHealth = () => {
    const optimalCount = allBiomarkers.filter(marker => {
      const ranges = marker.ranges;
      return marker.currentValue >= ranges.optimal[0] && marker.currentValue <= ranges.optimal[1];
    }).length;
    
    const suboptimalCount = allBiomarkers.filter(marker => {
      const ranges = marker.ranges;
      return marker.currentValue >= ranges.suboptimal[0] && marker.currentValue <= ranges.suboptimal[1];
    }).length;
    
    const normalCount = allBiomarkers.length - optimalCount - suboptimalCount;
    
    return { optimal: optimalCount, normal: normalCount, suboptimal: suboptimalCount };
  };

  const healthStats = getOverallHealth();

  const handleGenerateHealthInsights = async () => {
    try {
      setIsGeneratingInsights(true);
      
      const insights = await generateHealthInsights(biomarkerCategories, healthStats);
      setHealthInsights(insights);
    } catch (error) {
      console.error('Error generating health insights:', error);
      Alert.alert(
        'Analysis Error', 
        error.message || 'Failed to generate health insights. Please try again later.',
        [{ text: 'OK' }]
      );
    } finally {
      setIsGeneratingInsights(false);
    }
  };

  const SummaryTab = () => (
    <ScrollView style={styles.tabContent} showsVerticalScrollIndicator={false}>
      {/* Overall Health Score */}
      <View style={styles.summaryCard}>
        <Text style={styles.summaryTitle}>Overall Health Score</Text>
        <View style={styles.scoreContainer}>
          <Text style={styles.scoreValue}>
            {Math.round((healthStats.optimal * 100 + healthStats.normal * 60) / allBiomarkers.length)}
          </Text>
          <Text style={styles.scoreMax}>/100</Text>
        </View>
        <Text style={styles.scoreLabel}>Based on {allBiomarkers.length} biomarkers</Text>
      </View>

      {/* Health Breakdown */}
      <View style={styles.summaryCard}>
        <Text style={styles.summaryTitle}>Health Breakdown</Text>
        <View style={styles.statsGrid}>
          <View style={styles.statItem}>
            <View style={[styles.statDot, { backgroundColor: '#27ae60' }]} />
            <Text style={styles.statNumber}>{healthStats.optimal}</Text>
            <Text style={styles.statLabel}>Optimal</Text>
          </View>
          <View style={styles.statItem}>
            <View style={[styles.statDot, { backgroundColor: '#f1c40f' }]} />
            <Text style={styles.statNumber}>{healthStats.normal}</Text>
            <Text style={styles.statLabel}>Normal</Text>
          </View>
          <View style={styles.statItem}>
            <View style={[styles.statDot, { backgroundColor: '#e74c3c' }]} />
            <Text style={styles.statNumber}>{healthStats.suboptimal}</Text>
            <Text style={styles.statLabel}>Suboptimal</Text>
          </View>
        </View>
      </View>

      {/* Key Recommendations */}
      <View style={styles.summaryCard}>
        <Text style={styles.summaryTitle}>Key Recommendations</Text>
        <View style={styles.recommendation}>
          <Ionicons name="warning" size={16} color="#e74c3c" />
          <Text style={styles.recommendationText}>
            Focus on improving Vitamin D and Iron levels through supplements or dietary changes
          </Text>
        </View>
        <View style={styles.recommendation}>
          <Ionicons name="checkmark-circle" size={16} color="#27ae60" />
          <Text style={styles.recommendationText}>
            Excellent Vitamin B12 levels - maintain current intake
          </Text>
        </View>
        <View style={styles.recommendation}>
          <Ionicons name="information-circle" size={16} color="#f39c12" />
          <Text style={styles.recommendationText}>
            Consider retesting in 3 months to track progress
          </Text>
        </View>
      </View>

      {/* Recent Trends */}
      <View style={styles.summaryCard}>
        <Text style={styles.summaryTitle}>Recent Trends</Text>
        <Text style={styles.trendText}>
          📈 Vitamin D improved by 15% since last test{'\n'}
          📉 Iron levels decreased slightly - monitor closely{'\n'}
          ➡️ Other markers remain stable
        </Text>
      </View>

      {/* Health Insights */}
      <HealthInsights
        insights={healthInsights}
        onGenerateInsights={handleGenerateHealthInsights}
        isGenerating={isGeneratingInsights}
        hasData={allBiomarkers.length > 0}
      />
    </ScrollView>
  );

  const AllResultsTab = () => (
    <ScrollView style={styles.tabContent} showsVerticalScrollIndicator={false}>
      {Object.entries(biomarkerCategories).map(([categoryName, biomarkers]) => (
        <View key={categoryName}>
          <View style={styles.categoryHeader}>
            <Text style={styles.categoryTitle}>{categoryName}</Text>
            <Text style={styles.categoryCount}>{biomarkers.length} markers</Text>
          </View>
          
          {biomarkers.map((biomarker) => (
            <BiomarkerCard
              key={biomarker.id}
              title={biomarker.title}
              value={biomarker.value}
              unit={biomarker.unit}
              ranges={biomarker.ranges}
              currentValue={biomarker.currentValue}
              date={biomarker.date}
            />
          ))}
        </View>
      ))}
      
      <View style={styles.emptySpace} />
    </ScrollView>
  );

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity 
          style={styles.backButton} 
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="chevron-back" size={24} color="#111111" />
        </TouchableOpacity>
        <Text style={styles.title}>Diagnostic Report</Text>
        <View style={styles.placeholder} />
      </View>

      {/* Tab Navigation */}
      <View style={styles.tabContainer}>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'summary' && styles.activeTab]}
          onPress={() => setActiveTab('summary')}
        >
          <Text style={[styles.tabText, activeTab === 'summary' && styles.activeTabText]}>
            Summary
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'results' && styles.activeTab]}
          onPress={() => setActiveTab('results')}
        >
          <Text style={[styles.tabText, activeTab === 'results' && styles.activeTabText]}>
            All Results
          </Text>
        </TouchableOpacity>
      </View>

      {/* Tab Content */}
      {activeTab === 'summary' ? <SummaryTab /> : <AllResultsTab />}
    </View>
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
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 16,
    backgroundColor: 'white',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 2,
  },
  backButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#f0f0f0',
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1a1a1a',
    fontFamily: 'Inter-Bold',
  },
  placeholder: {
    width: 32,
  },
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: 'white',
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  tab: {
    flex: 1,
    paddingVertical: 16,
    alignItems: 'center',
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  activeTab: {
    borderBottomColor: '#111111',
  },
  tabText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#666',
    fontFamily: 'Inter-Medium',
  },
  activeTabText: {
    color: '#111111',
    fontWeight: '600',
    fontFamily: 'Inter-SemiBold',
  },
  tabContent: {
    flex: 1,
    paddingVertical: 8,
  },
  summaryCard: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    marginHorizontal: 16,
    marginVertical: 8,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 3,
  },
  summaryTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1a1a1a',
    marginBottom: 12,
    fontFamily: 'Inter-SemiBold',
  },
  scoreContainer: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'center',
    marginBottom: 8,
  },
  scoreValue: {
    fontSize: 36,
    fontWeight: 'bold',
    color: '#111111',
    fontFamily: 'Inter-Bold',
  },
  scoreMax: {
    fontSize: 18,
    color: '#666',
    fontFamily: 'Inter-Regular',
  },
  scoreLabel: {
    fontSize: 12,
    color: '#999',
    textAlign: 'center',
    fontFamily: 'Inter-Regular',
  },
  statsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  statItem: {
    alignItems: 'center',
  },
  statDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginBottom: 8,
  },
  statNumber: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#111111',
    fontFamily: 'Inter-Bold',
  },
  statLabel: {
    fontSize: 12,
    color: '#666',
    fontFamily: 'Inter-Regular',
  },
  recommendation: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  recommendationText: {
    fontSize: 14,
    color: '#333',
    marginLeft: 8,
    flex: 1,
    lineHeight: 20,
    fontFamily: 'Inter-Regular',
  },
  trendText: {
    fontSize: 14,
    color: '#333',
    lineHeight: 20,
    fontFamily: 'Inter-Regular',
  },
  categoryHeader: {
    backgroundColor: '#f8f9fa',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  categoryTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1a1a1a',
    fontFamily: 'Inter-SemiBold',
  },
  categoryCount: {
    fontSize: 12,
    color: '#666',
    fontFamily: 'Inter-Regular',
  },
  emptySpace: {
    height: 20,
  },
});

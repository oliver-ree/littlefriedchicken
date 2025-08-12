import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import BiomarkerCard from '../components/BiomarkerCard';
import GroupedBiomarkerCard from '../components/GroupedBiomarkerCard';
import HealthInsights from '../components/HealthInsights';
import { generateHealthInsights } from '../utils/healthInsightsAI';

export default function DiagnosticReportGroupedScreen({ navigation }) {
  const [activeTab, setActiveTab] = useState('summary');
  const [healthInsights, setHealthInsights] = useState(null);
  const [isGeneratingInsights, setIsGeneratingInsights] = useState(false);

  // Complete biomarker data with all 81 markers organized by category
  const biomarkerCategories = {
    'Body Composition': {
      description: 'Reflects the balance of fat and muscle in your body',
      icon: 'body',
      biomarkers: [
        { id: 1, title: 'BMI', value: '23.2', unit: 'kg/m²', currentValue: 75, category: 'Body Composition', date: '2024-01-15', ranges: { optimal: [70, 100], normal: [40, 70], suboptimal: [0, 40] } },
        { id: 2, title: 'Waist Height Ratio', value: '0.48', unit: '', currentValue: 85, category: 'Body Composition', date: '2024-01-15', ranges: { optimal: [70, 100], normal: [40, 70], suboptimal: [0, 40] } },
      ]
    },
    'Blood Sugar & Metabolism': {
      description: 'Measures how well your body processes glucose and energy',
      icon: 'medical',
      biomarkers: [
        { id: 3, title: 'HbA1c', value: '5.2', unit: '%', currentValue: 80, category: 'Blood Sugar', date: '2024-01-15', ranges: { optimal: [70, 100], normal: [40, 70], suboptimal: [0, 40] } },
      ]
    },
    'Thyroid Function': {
      description: 'Controls metabolism, energy, and hormone regulation',
      icon: 'fitness',
      biomarkers: [
        { id: 4, title: 'TSH', value: '2.1', unit: 'mIU/L', currentValue: 60, category: 'Thyroid', date: '2024-01-15', ranges: { optimal: [70, 100], normal: [40, 70], suboptimal: [0, 40] } },
        { id: 5, title: 'FT3', value: '3.2', unit: 'pg/mL', currentValue: 75, category: 'Thyroid', date: '2024-01-15', ranges: { optimal: [70, 100], normal: [40, 70], suboptimal: [0, 40] } },
        { id: 6, title: 'FT4', value: '1.4', unit: 'ng/dL', currentValue: 85, category: 'Thyroid', date: '2024-01-15', ranges: { optimal: [70, 100], normal: [40, 70], suboptimal: [0, 40] } },
      ]
    },
    'Liver Function': {
      description: 'Evaluates liver health and detoxification capacity',
      icon: 'medkit',
      biomarkers: [
        { id: 7, title: 'Albumin', value: '4.2', unit: 'g/dL', currentValue: 80, category: 'Liver', date: '2024-01-15', ranges: { optimal: [70, 100], normal: [40, 70], suboptimal: [0, 40] } },
        { id: 8, title: 'GGT', value: '28', unit: 'U/L', currentValue: 65, category: 'Liver', date: '2024-01-15', ranges: { optimal: [70, 100], normal: [40, 70], suboptimal: [0, 40] } },
        { id: 9, title: 'AST', value: '22', unit: 'U/L', currentValue: 75, category: 'Liver', date: '2024-01-15', ranges: { optimal: [70, 100], normal: [40, 70], suboptimal: [0, 40] } },
        { id: 10, title: 'ALT', value: '18', unit: 'U/L', currentValue: 85, category: 'Liver', date: '2024-01-15', ranges: { optimal: [70, 100], normal: [40, 70], suboptimal: [0, 40] } },
        { id: 11, title: 'ALP', value: '68', unit: 'U/L', currentValue: 70, category: 'Liver', date: '2024-01-15', ranges: { optimal: [70, 100], normal: [40, 70], suboptimal: [0, 40] } },
      ]
    },
    'Kidney Function': {
      description: 'Kidney health and waste filtration efficiency',
      icon: 'water',
      biomarkers: [
        { id: 12, title: 'Urea', value: '25', unit: 'mg/dL', currentValue: 70, category: 'Kidney', date: '2024-01-15', ranges: { optimal: [70, 100], normal: [40, 70], suboptimal: [0, 40] } },
        { id: 13, title: 'Uric Acid', value: '4.8', unit: 'mg/dL', currentValue: 65, category: 'Kidney', date: '2024-01-15', ranges: { optimal: [70, 100], normal: [40, 70], suboptimal: [0, 40] } },
        { id: 14, title: 'Creatinine', value: '1.1', unit: 'mg/dL', currentValue: 80, category: 'Kidney', date: '2024-01-15', ranges: { optimal: [70, 100], normal: [40, 70], suboptimal: [0, 40] } },
        { id: 15, title: 'eGFR', value: '95', unit: 'mL/min', currentValue: 85, category: 'Kidney', date: '2024-01-15', ranges: { optimal: [70, 100], normal: [40, 70], suboptimal: [0, 40] } },
      ]
    },
    'Cardiovascular': {
      description: 'Heart health and circulation system markers',
      icon: 'heart',
      biomarkers: [
        { id: 16, title: 'LDL', value: '98', unit: 'mg/dL', currentValue: 45, category: 'Cardiovascular', date: '2024-01-15', ranges: { optimal: [0, 30], normal: [30, 60], suboptimal: [60, 100] } },
        { id: 17, title: 'HDL', value: '65', unit: 'mg/dL', currentValue: 85, category: 'Cardiovascular', date: '2024-01-15', ranges: { optimal: [70, 100], normal: [40, 70], suboptimal: [0, 40] } },
        { id: 18, title: 'Triglycerides', value: '85', unit: 'mg/dL', currentValue: 80, category: 'Cardiovascular', date: '2024-01-15', ranges: { optimal: [70, 100], normal: [40, 70], suboptimal: [0, 40] } },
        { id: 19, title: 'Cholesterol Total', value: '185', unit: 'mg/dL', currentValue: 75, category: 'Cardiovascular', date: '2024-01-15', ranges: { optimal: [70, 100], normal: [40, 70], suboptimal: [0, 40] } },
        { id: 20, title: 'HDL Ratio', value: '3.2', unit: '', currentValue: 80, category: 'Cardiovascular', date: '2024-01-15', ranges: { optimal: [70, 100], normal: [40, 70], suboptimal: [0, 40] } },
        { id: 21, title: 'ApoB', value: '85', unit: 'mg/dL', currentValue: 65, category: 'Cardiovascular', date: '2024-01-15', ranges: { optimal: [70, 100], normal: [40, 70], suboptimal: [0, 40] } },
        { id: 22, title: 'VO2 Max', value: '45', unit: 'mL/kg/min', currentValue: 75, category: 'Cardiovascular', date: '2024-01-15', ranges: { optimal: [70, 100], normal: [40, 70], suboptimal: [0, 40] } },
        { id: 23, title: 'RHR', value: '65', unit: 'bpm', currentValue: 80, category: 'Cardiovascular', date: '2024-01-15', ranges: { optimal: [70, 100], normal: [40, 70], suboptimal: [0, 40] } },
        { id: 24, title: 'hs-CRP', value: '1.2', unit: 'mg/L', currentValue: 60, category: 'Cardiovascular', date: '2024-01-15', ranges: { optimal: [70, 100], normal: [40, 70], suboptimal: [0, 40] } },
        { id: 25, title: 'Blood Pressure', value: '118/78', unit: 'mmHg', currentValue: 80, category: 'Cardiovascular', date: '2024-01-15', ranges: { optimal: [70, 100], normal: [40, 70], suboptimal: [0, 40] } },
      ]
    },
    'Hormones': {
      description: 'Reproductive and stress hormone balance',
      icon: 'male-female',
      biomarkers: [
        { id: 26, title: 'Estradiol', value: '35', unit: 'pg/mL', currentValue: 70, category: 'Hormones', date: '2024-01-15', ranges: { optimal: [70, 100], normal: [40, 70], suboptimal: [0, 40] } },
        { id: 27, title: 'FSH', value: '6.2', unit: 'mIU/mL', currentValue: 75, category: 'Hormones', date: '2024-01-15', ranges: { optimal: [70, 100], normal: [40, 70], suboptimal: [0, 40] } },
        { id: 28, title: 'LH', value: '4.8', unit: 'mIU/mL', currentValue: 80, category: 'Hormones', date: '2024-01-15', ranges: { optimal: [70, 100], normal: [40, 70], suboptimal: [0, 40] } },
        { id: 29, title: 'Progesterone', value: '12', unit: 'ng/mL', currentValue: 65, category: 'Hormones', date: '2024-01-15', ranges: { optimal: [70, 100], normal: [40, 70], suboptimal: [0, 40] } },
        { id: 30, title: 'Total Testosterone', value: '450', unit: 'ng/dL', currentValue: 75, category: 'Hormones', date: '2024-01-15', ranges: { optimal: [70, 100], normal: [40, 70], suboptimal: [0, 40] } },
        { id: 31, title: 'Free Testosterone', value: '18', unit: 'pg/mL', currentValue: 80, category: 'Hormones', date: '2024-01-15', ranges: { optimal: [70, 100], normal: [40, 70], suboptimal: [0, 40] } },
        { id: 32, title: 'DHEA-S', value: '285', unit: 'μg/dL', currentValue: 70, category: 'Hormones', date: '2024-01-15', ranges: { optimal: [70, 100], normal: [40, 70], suboptimal: [0, 40] } },
        { id: 33, title: 'Free Androgen Index', value: '8.5', unit: '', currentValue: 75, category: 'Hormones', date: '2024-01-15', ranges: { optimal: [70, 100], normal: [40, 70], suboptimal: [0, 40] } },
        { id: 34, title: 'SHBG', value: '32', unit: 'nmol/L', currentValue: 80, category: 'Hormones', date: '2024-01-15', ranges: { optimal: [70, 100], normal: [40, 70], suboptimal: [0, 40] } },
      ]
    },
    'Physical Performance': {
      description: 'Strength, endurance, and physical capability metrics',
      icon: 'barbell',
      biomarkers: [
        { id: 35, title: 'Maximal Reach', value: '185', unit: 'cm', currentValue: 80, category: 'Physical', date: '2024-01-15', ranges: { optimal: [70, 100], normal: [40, 70], suboptimal: [0, 40] } },
        { id: 36, title: 'Max Push Ups', value: '45', unit: '', currentValue: 75, category: 'Physical', date: '2024-01-15', ranges: { optimal: [70, 100], normal: [40, 70], suboptimal: [0, 40] } },
        { id: 37, title: 'Max Squats', value: '65', unit: '', currentValue: 80, category: 'Physical', date: '2024-01-15', ranges: { optimal: [70, 100], normal: [40, 70], suboptimal: [0, 40] } },
        { id: 38, title: 'Max Plank Time', value: '180', unit: 'sec', currentValue: 85, category: 'Physical', date: '2024-01-15', ranges: { optimal: [70, 100], normal: [40, 70], suboptimal: [0, 40] } },
        { id: 39, title: 'Max Sit to Stand', value: '25', unit: '', currentValue: 70, category: 'Physical', date: '2024-01-15', ranges: { optimal: [70, 100], normal: [40, 70], suboptimal: [0, 40] } },
        { id: 40, title: 'Grip Strength', value: '45', unit: 'kg', currentValue: 75, category: 'Physical', date: '2024-01-15', ranges: { optimal: [70, 100], normal: [40, 70], suboptimal: [0, 40] } },
        { id: 41, title: 'CK', value: '125', unit: 'U/L', currentValue: 65, category: 'Physical', date: '2024-01-15', ranges: { optimal: [70, 100], normal: [40, 70], suboptimal: [0, 40] } },
      ]
    },
    'Vitamins & Minerals': {
      description: 'Essential nutrients for optimal body function',
      icon: 'nutrition',
      biomarkers: [
        { id: 42, title: 'Vitamin D', value: '32', unit: 'ng/mL', currentValue: 45, category: 'Vitamins', date: '2024-01-15', ranges: { optimal: [60, 100], normal: [30, 60], suboptimal: [0, 30] } },
        { id: 43, title: 'Ferritin', value: '18', unit: 'ng/mL', currentValue: 25, category: 'Vitamins', date: '2024-01-15', ranges: { optimal: [60, 100], normal: [30, 60], suboptimal: [0, 30] } },
        { id: 44, title: 'Vitamin B12', value: '650', unit: 'pg/mL', currentValue: 85, category: 'Vitamins', date: '2024-01-15', ranges: { optimal: [70, 100], normal: [40, 70], suboptimal: [0, 40] } },
        { id: 45, title: 'Calcium', value: '9.8', unit: 'mg/dL', currentValue: 75, category: 'Vitamins', date: '2024-01-15', ranges: { optimal: [70, 100], normal: [40, 70], suboptimal: [0, 40] } },
        { id: 46, title: 'Vitamin C', value: '1.2', unit: 'mg/dL', currentValue: 80, category: 'Vitamins', date: '2024-01-15', ranges: { optimal: [70, 100], normal: [40, 70], suboptimal: [0, 40] } },
        { id: 47, title: 'Folate', value: '15', unit: 'ng/mL', currentValue: 85, category: 'Vitamins', date: '2024-01-15', ranges: { optimal: [70, 100], normal: [40, 70], suboptimal: [0, 40] } },
        { id: 48, title: 'Magnesium', value: '2.1', unit: 'mg/dL', currentValue: 70, category: 'Vitamins', date: '2024-01-15', ranges: { optimal: [70, 100], normal: [40, 70], suboptimal: [0, 40] } },
      ]
    },
    'Nutrition & Diet': {
      description: 'Daily nutritional intake and dietary patterns',
      icon: 'restaurant',
      biomarkers: [
        { id: 49, title: 'Calorie Intake', value: '2200', unit: 'kcal', currentValue: 80, category: 'Nutrition', date: '2024-01-15', ranges: { optimal: [70, 100], normal: [40, 70], suboptimal: [0, 40] } },
        { id: 50, title: 'Protein Intake', value: '85', unit: 'g', currentValue: 75, category: 'Nutrition', date: '2024-01-15', ranges: { optimal: [70, 100], normal: [40, 70], suboptimal: [0, 40] } },
        { id: 51, title: 'Fiber Intake', value: '28', unit: 'g', currentValue: 80, category: 'Nutrition', date: '2024-01-15', ranges: { optimal: [70, 100], normal: [40, 70], suboptimal: [0, 40] } },
        { id: 52, title: 'Meal Frequency', value: '4', unit: '/day', currentValue: 85, category: 'Nutrition', date: '2024-01-15', ranges: { optimal: [70, 100], normal: [40, 70], suboptimal: [0, 40] } },
        { id: 53, title: 'Whole Foods Intake', value: '75', unit: '%', currentValue: 80, category: 'Nutrition', date: '2024-01-15', ranges: { optimal: [70, 100], normal: [40, 70], suboptimal: [0, 40] } },
        { id: 54, title: 'Alcohol Intake', value: '2', unit: 'units/week', currentValue: 70, category: 'Nutrition', date: '2024-01-15', ranges: { optimal: [70, 100], normal: [40, 70], suboptimal: [0, 40] } },
        { id: 55, title: 'Sugar Intake', value: '35', unit: 'g', currentValue: 65, category: 'Nutrition', date: '2024-01-15', ranges: { optimal: [70, 100], normal: [40, 70], suboptimal: [0, 40] } },
      ]
    },
    'Activity & Fitness': {
      description: 'Daily movement and exercise patterns',
      icon: 'walk',
      biomarkers: [
        { id: 56, title: 'Average Daily Steps', value: '8500', unit: 'steps', currentValue: 75, category: 'Activity', date: '2024-01-15', ranges: { optimal: [70, 100], normal: [40, 70], suboptimal: [0, 40] } },
        { id: 57, title: 'Weekly Active Minutes', value: '180', unit: 'min', currentValue: 80, category: 'Activity', date: '2024-01-15', ranges: { optimal: [70, 100], normal: [40, 70], suboptimal: [0, 40] } },
        { id: 58, title: 'Weekly Calories Burned', value: '2200', unit: 'kcal', currentValue: 85, category: 'Activity', date: '2024-01-15', ranges: { optimal: [70, 100], normal: [40, 70], suboptimal: [0, 40] } },
        { id: 59, title: 'Average Activity Level', value: '7', unit: '/10', currentValue: 75, category: 'Activity', date: '2024-01-15', ranges: { optimal: [70, 100], normal: [40, 70], suboptimal: [0, 40] } },
        { id: 60, title: 'Weekly Cardio Activity', value: '120', unit: 'min', currentValue: 80, category: 'Activity', date: '2024-01-15', ranges: { optimal: [70, 100], normal: [40, 70], suboptimal: [0, 40] } },
        { id: 61, title: 'Weekly Strength Activity', value: '90', unit: 'min', currentValue: 70, category: 'Activity', date: '2024-01-15', ranges: { optimal: [70, 100], normal: [40, 70], suboptimal: [0, 40] } },
        { id: 62, title: 'Standing Hours', value: '6', unit: 'hrs/day', currentValue: 75, category: 'Activity', date: '2024-01-15', ranges: { optimal: [70, 100], normal: [40, 70], suboptimal: [0, 40] } },
      ]
    },
    'Sleep & Recovery': {
      description: 'Sleep quality and recovery metrics',
      icon: 'bed',
      biomarkers: [
        { id: 63, title: 'Average Sleep Hours', value: '7.5', unit: 'hrs', currentValue: 80, category: 'Sleep', date: '2024-01-15', ranges: { optimal: [70, 100], normal: [40, 70], suboptimal: [0, 40] } },
        { id: 64, title: 'Sleep Quality Rating', value: '8', unit: '/10', currentValue: 85, category: 'Sleep', date: '2024-01-15', ranges: { optimal: [70, 100], normal: [40, 70], suboptimal: [0, 40] } },
        { id: 65, title: 'Sleep Phases', value: '4', unit: 'cycles', currentValue: 75, category: 'Sleep', date: '2024-01-15', ranges: { optimal: [70, 100], normal: [40, 70], suboptimal: [0, 40] } },
        { id: 66, title: 'Consistent Sleep Time', value: '85', unit: '%', currentValue: 80, category: 'Sleep', date: '2024-01-15', ranges: { optimal: [70, 100], normal: [40, 70], suboptimal: [0, 40] } },
        { id: 67, title: 'Sleep Hygiene Rating', value: '7', unit: '/10', currentValue: 75, category: 'Sleep', date: '2024-01-15', ranges: { optimal: [70, 100], normal: [40, 70], suboptimal: [0, 40] } },
      ]
    },
    'Digital Wellness': {
      description: 'Screen time and digital device usage patterns',
      icon: 'phone-portrait',
      biomarkers: [
        { id: 68, title: 'Screen Time', value: '4.5', unit: 'hrs/day', currentValue: 45, category: 'Digital', date: '2024-01-15', ranges: { optimal: [70, 100], normal: [40, 70], suboptimal: [0, 40] } },
        { id: 69, title: 'Phone Pickup Frequency', value: '85', unit: '/day', currentValue: 35, category: 'Digital', date: '2024-01-15', ranges: { optimal: [70, 100], normal: [40, 70], suboptimal: [0, 40] } },
      ]
    },
    'Mental Health & Wellbeing': {
      description: 'Emotional balance and psychological wellness',
      icon: 'happy',
      biomarkers: [
        { id: 70, title: 'Confidence in Body', value: '7', unit: '/10', currentValue: 70, category: 'Mental Health', date: '2024-01-15', ranges: { optimal: [70, 100], normal: [40, 70], suboptimal: [0, 40] } },
        { id: 71, title: 'Confidence in Hair', value: '8', unit: '/10', currentValue: 80, category: 'Mental Health', date: '2024-01-15', ranges: { optimal: [70, 100], normal: [40, 70], suboptimal: [0, 40] } },
        { id: 72, title: 'Confidence in Skin', value: '6', unit: '/10', currentValue: 60, category: 'Mental Health', date: '2024-01-15', ranges: { optimal: [70, 100], normal: [40, 70], suboptimal: [0, 40] } },
        { id: 73, title: 'Mood', value: '7', unit: '/10', currentValue: 70, category: 'Mental Health', date: '2024-01-15', ranges: { optimal: [70, 100], normal: [40, 70], suboptimal: [0, 40] } },
        { id: 74, title: 'Anxiety', value: '3', unit: '/10', currentValue: 70, category: 'Mental Health', date: '2024-01-15', ranges: { optimal: [70, 100], normal: [40, 70], suboptimal: [0, 40] } },
        { id: 75, title: 'Stress', value: '4', unit: '/10', currentValue: 60, category: 'Mental Health', date: '2024-01-15', ranges: { optimal: [70, 100], normal: [40, 70], suboptimal: [0, 40] } },
        { id: 76, title: 'Mood Swings', value: '2', unit: '/10', currentValue: 80, category: 'Mental Health', date: '2024-01-15', ranges: { optimal: [70, 100], normal: [40, 70], suboptimal: [0, 40] } },
      ]
    },
    'Cognitive Function': {
      description: 'Memory, focus, and mental performance',
      icon: 'brain',
      biomarkers: [
        { id: 77, title: 'Memory', value: '8', unit: '/10', currentValue: 80, category: 'Cognitive', date: '2024-01-15', ranges: { optimal: [70, 100], normal: [40, 70], suboptimal: [0, 40] } },
        { id: 78, title: 'Focus', value: '7', unit: '/10', currentValue: 70, category: 'Cognitive', date: '2024-01-15', ranges: { optimal: [70, 100], normal: [40, 70], suboptimal: [0, 40] } },
        { id: 79, title: 'Executive Function', value: '8', unit: '/10', currentValue: 80, category: 'Cognitive', date: '2024-01-15', ranges: { optimal: [70, 100], normal: [40, 70], suboptimal: [0, 40] } },
      ]
    },
    'Sexual Health & Energy': {
      description: 'Libido, sexual function, and energy levels',
      icon: 'heart-circle',
      biomarkers: [
        { id: 80, title: 'Libido', value: '7', unit: '/10', currentValue: 70, category: 'Sexual Health', date: '2024-01-15', ranges: { optimal: [70, 100], normal: [40, 70], suboptimal: [0, 40] } },
        { id: 81, title: 'Sexual Dysfunction', value: '2', unit: '/10', currentValue: 85, category: 'Sexual Health', date: '2024-01-15', ranges: { optimal: [70, 100], normal: [40, 70], suboptimal: [0, 40] } },
        { id: 82, title: 'Premature Ejaculation', value: '1', unit: '/10', currentValue: 90, category: 'Sexual Health', date: '2024-01-15', ranges: { optimal: [70, 100], normal: [40, 70], suboptimal: [0, 40] } },
        { id: 83, title: 'Energy Levels', value: '8', unit: '/10', currentValue: 80, category: 'Sexual Health', date: '2024-01-15', ranges: { optimal: [70, 100], normal: [40, 70], suboptimal: [0, 40] } },
      ]
    }
  };

  // Flatten all biomarkers for overall calculations
  const allBiomarkers = Object.values(biomarkerCategories).map(category => category.biomarkers).flat();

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
      
      // Convert back to the format expected by the AI
      const biomarkerCategoriesForAI = {};
      Object.entries(biomarkerCategories).forEach(([key, value]) => {
        biomarkerCategoriesForAI[key] = value.biomarkers;
      });
      
      const insights = await generateHealthInsights(biomarkerCategoriesForAI, healthStats);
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
      {Object.entries(biomarkerCategories).map(([categoryName, categoryData]) => (
        <GroupedBiomarkerCard
          key={categoryName}
          title={categoryName}
          description={categoryData.description}
          icon={categoryData.icon}
          biomarkers={categoryData.biomarkers}
          navigation={navigation}
        />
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
  emptySpace: {
    height: 20,
  },
});

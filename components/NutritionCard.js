import React, { useState } from 'react';
import { View, Text, StyleSheet, Image, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import EmojiConfetti from './EmojiConfetti';

const NutritionCard = ({ 
  nutrition, 
  percentages, 
  imageUri, 
  onSave, 
  onRetake,
  isLoading = false 
}) => {
  const [showConfetti, setShowConfetti] = useState(false);
  const [cardPosition, setCardPosition] = useState({ x: 0, y: 0 });
  
  if (!nutrition) return null;

  const handleSave = () => {
    setShowConfetti(true);
    onSave && onSave();
  };

  const getProgressColor = (percentage) => {
    if (percentage <= 50) return '#e74c3c'; // Red - too low
    if (percentage <= 85) return '#f39c12'; // Orange - getting there
    if (percentage <= 100) return '#27ae60'; // Green - good
    return '#e67e22'; // Orange - over target
  };

  const NutrientBar = ({ label, value, unit, percentage, target }) => (
    <View style={styles.nutrientRow}>
      <View style={styles.nutrientHeader}>
        <Text style={styles.nutrientLabel}>{label}</Text>
        <Text style={styles.nutrientValue}>
          {value}{unit} / {target}{unit}
        </Text>
      </View>
      <View style={styles.progressBarContainer}>
        <View 
          style={[
            styles.progressBar, 
            { 
              width: `${Math.min(percentage, 100)}%`,
              backgroundColor: getProgressColor(percentage)
            }
          ]} 
        />
      </View>
      <Text style={[styles.percentageText, { color: getProgressColor(percentage) }]}>
        {percentage}%
      </Text>
    </View>
  );

  const getConfidenceColor = (confidence) => {
    switch (confidence) {
      case 'high': return '#27ae60';
      case 'medium': return '#f39c12';
      case 'low': return '#e74c3c';
      case 'not-food': return '#9b59b6';
      default: return '#95a5a6';
    }
  };

  const getHealthScoreColor = (score) => {
    if (score >= 90) return '#2ecc71'; // Bright green - exceptional
    if (score >= 80) return '#27ae60'; // Green - very healthy
    if (score >= 70) return '#f1c40f'; // Yellow - healthy
    if (score >= 60) return '#f39c12'; // Orange - moderate
    if (score >= 40) return '#e67e22'; // Dark orange - poor
    if (score >= 20) return '#e74c3c'; // Red - very poor
    return '#c0392b'; // Dark red - terrible
  };

  const getHealthScoreText = (score) => {
    if (score >= 90) return 'Exceptional';
    if (score >= 80) return 'Very Healthy';
    if (score >= 70) return 'Healthy';
    if (score >= 60) return 'Moderate';
    if (score >= 40) return 'Poor';
    if (score >= 20) return 'Very Poor';
    if (score > 0) return 'Terrible';
    return 'Not Food';
  };

  return (
    <View 
      style={styles.container}
      onLayout={(event) => {
        const { x, y, width, height } = event.nativeEvent.layout;
        // Calculate center position of the card
        setCardPosition({ 
          x: x + width / 2, 
          y: y + height / 2 
        });
      }}
    >
      {/* Food Image */}
      {imageUri && (
        <View style={styles.imageContainer}>
          <Image source={{ uri: imageUri }} style={styles.foodImage} />
          <TouchableOpacity style={styles.retakeButton} onPress={onRetake}>
            <Ionicons name="camera" size={16} color="white" />
          </TouchableOpacity>
        </View>
      )}

      {/* Food Name & Confidence */}
      <View style={styles.header}>
        <Text style={styles.foodName}>{nutrition.name}</Text>
        <View style={[styles.confidenceBadge, { backgroundColor: getConfidenceColor(nutrition.confidence) }]}>
          <Text style={styles.confidenceText}>{nutrition.confidence}</Text>
        </View>
      </View>

      {/* Serving Size */}
      <Text style={styles.servingSize}>📏 {nutrition.serving_size}</Text>

      {/* Calories - Main Highlight */}
      <View style={styles.caloriesContainer}>
        <Text style={styles.caloriesLabel}>Calories</Text>
        <Text style={styles.caloriesValue}>{nutrition.calories}</Text>
        <Text style={styles.caloriesPercentage}>
          {nutrition.confidence === 'not-food' 
            ? "🤔 Maybe try actual food next time?" 
            : `${percentages?.calories || 0}% of daily goal`
          }
        </Text>
      </View>

      {/* Health Score */}
      <View style={styles.healthScoreContainer}>
        <View style={styles.healthScoreHeader}>
          <Text style={styles.healthScoreLabel}>Health Score</Text>
          <View style={[styles.healthScoreBadge, { backgroundColor: getHealthScoreColor(nutrition.health_score || 0) }]}>
            <Text style={styles.healthScoreNumber}>{nutrition.health_score || 0}</Text>
            <Text style={styles.healthScoreMax}>/100</Text>
          </View>
        </View>
        <Text style={[styles.healthScoreText, { color: getHealthScoreColor(nutrition.health_score || 0) }]}>
          {getHealthScoreText(nutrition.health_score || 0)}
        </Text>
        
        {/* Improvement Tip */}
        {nutrition.improvement_tip && (
          <View style={styles.improvementTipContainer}>
            <Ionicons name="bulb" size={14} color="#f39c12" />
            <Text style={styles.improvementTipText}>{nutrition.improvement_tip}</Text>
          </View>
        )}
      </View>

      {/* Macronutrients */}
      <View style={styles.macrosContainer}>
        <Text style={styles.sectionTitle}>Macronutrients</Text>
        
        <NutrientBar 
          label="Protein" 
          value={nutrition.protein} 
          unit="g"
          percentage={percentages?.protein || 0}
          target={150}
        />
        
        <NutrientBar 
          label="Carbs" 
          value={nutrition.carbs} 
          unit="g"
          percentage={percentages?.carbs || 0}
          target={250}
        />
        
        <NutrientBar 
          label="Fat" 
          value={nutrition.fat} 
          unit="g"
          percentage={percentages?.fat || 0}
          target={65}
        />
      </View>

      {/* Other Nutrients */}
      <View style={styles.othersContainer}>
        <Text style={styles.sectionTitle}>Other Nutrients</Text>
        
        <NutrientBar 
          label="Fiber" 
          value={nutrition.fiber} 
          unit="g"
          percentage={percentages?.fiber || 0}
          target={25}
        />
        
        <NutrientBar 
          label="Sugar" 
          value={nutrition.sugar} 
          unit="g"
          percentage={percentages?.sugar || 0}
          target={50}
        />
      </View>

      {/* Notes */}
      {nutrition.notes && (
        <View style={styles.notesContainer}>
          <Text style={styles.notesLabel}>Notes:</Text>
          <Text style={styles.notesText}>{nutrition.notes}</Text>
        </View>
      )}

      {/* Action Buttons */}
      <View style={styles.buttonContainer}>
        <TouchableOpacity 
          style={styles.retakeFullButton} 
          onPress={onRetake}
          disabled={isLoading}
        >
          <Ionicons name="camera-outline" size={20} color="#666" />
          <Text style={styles.retakeButtonText}>Retake Photo</Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={styles.saveButton} 
          onPress={handleSave}
          disabled={isLoading}
        >
          <Ionicons name="checkmark" size={20} color="white" />
          <Text style={styles.saveButtonText}>Save to Log</Text>
        </TouchableOpacity>
      </View>
      
      {/* Food Emoji Confetti */}
      <EmojiConfetti
        emoji="🍽️"
        isVisible={showConfetti}
        onComplete={() => setShowConfetti(false)}
        startPosition={cardPosition}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    margin: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  imageContainer: {
    position: 'relative',
    marginBottom: 16,
  },
  foodImage: {
    width: '100%',
    height: 200,
    borderRadius: 8,
    backgroundColor: '#f0f0f0',
  },
  retakeButton: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: 'rgba(0,0,0,0.6)',
    borderRadius: 16,
    width: 32,
    height: 32,
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  foodName: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#111111',
    fontFamily: 'Inter-Bold',
    flex: 1,
  },
  confidenceBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    marginLeft: 8,
  },
  confidenceText: {
    color: 'white',
    fontSize: 12,
    fontWeight: '600',
    fontFamily: 'Inter-SemiBold',
    textTransform: 'uppercase',
  },
  servingSize: {
    fontSize: 14,
    color: '#666',
    marginBottom: 16,
    fontFamily: 'Inter-Regular',
  },
  caloriesContainer: {
    backgroundColor: '#f8f9fa',
    borderRadius: 8,
    padding: 16,
    alignItems: 'center',
    marginBottom: 16,
  },
  caloriesLabel: {
    fontSize: 14,
    color: '#666',
    fontFamily: 'Inter-Regular',
  },
  caloriesValue: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#111111',
    fontFamily: 'Inter-Bold',
  },
  caloriesPercentage: {
    fontSize: 12,
    color: '#666',
    fontFamily: 'Inter-Regular',
  },
  healthScoreContainer: {
    backgroundColor: '#f8f9fa',
    borderRadius: 8,
    padding: 16,
    marginBottom: 16,
  },
  healthScoreHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  healthScoreLabel: {
    fontSize: 14,
    color: '#666',
    fontFamily: 'Inter-Medium',
  },
  healthScoreBadge: {
    flexDirection: 'row',
    alignItems: 'baseline',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  healthScoreNumber: {
    fontSize: 18,
    fontWeight: 'bold',
    color: 'white',
    fontFamily: 'Inter-Bold',
  },
  healthScoreMax: {
    fontSize: 12,
    color: 'white',
    opacity: 0.8,
    fontFamily: 'Inter-Regular',
  },
  healthScoreText: {
    fontSize: 12,
    fontWeight: '600',
    textAlign: 'center',
    fontFamily: 'Inter-SemiBold',
  },
  improvementTipContainer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginTop: 8,
    padding: 8,
    backgroundColor: '#fff9e6',
    borderRadius: 6,
    borderLeftWidth: 3,
    borderLeftColor: '#f39c12',
  },
  improvementTipText: {
    fontSize: 11,
    color: '#d68910',
    fontFamily: 'Inter-Medium',
    flex: 1,
    marginLeft: 6,
    lineHeight: 16,
  },
  macrosContainer: {
    marginBottom: 16,
  },
  othersContainer: {
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111111',
    marginBottom: 12,
    fontFamily: 'Inter-SemiBold',
  },
  nutrientRow: {
    marginBottom: 12,
  },
  nutrientHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  nutrientLabel: {
    fontSize: 14,
    color: '#333',
    fontFamily: 'Inter-Medium',
  },
  nutrientValue: {
    fontSize: 14,
    color: '#666',
    fontFamily: 'Inter-Regular',
  },
  progressBarContainer: {
    height: 6,
    backgroundColor: '#e0e0e0',
    borderRadius: 3,
    marginBottom: 4,
  },
  progressBar: {
    height: '100%',
    borderRadius: 3,
  },
  percentageText: {
    fontSize: 12,
    fontWeight: '600',
    textAlign: 'right',
    fontFamily: 'Inter-SemiBold',
  },
  notesContainer: {
    backgroundColor: '#f8f9fa',
    borderRadius: 8,
    padding: 12,
    marginBottom: 16,
  },
  notesLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
    fontFamily: 'Inter-SemiBold',
  },
  notesText: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
    fontFamily: 'Inter-Regular',
  },
  buttonContainer: {
    flexDirection: 'row',
    gap: 12,
  },
  retakeFullButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#f8f9fa',
    paddingVertical: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  retakeButtonText: {
    marginLeft: 8,
    fontSize: 14,
    color: '#666',
    fontFamily: 'Inter-Medium',
  },
  saveButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#111111',
    paddingVertical: 12,
    borderRadius: 8,
  },
  saveButtonText: {
    marginLeft: 8,
    fontSize: 14,
    color: 'white',
    fontWeight: '600',
    fontFamily: 'Inter-SemiBold',
  },
});

export default NutritionCard;

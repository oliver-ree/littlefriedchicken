import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ActivityIndicator, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const NutritionHealthTips = ({ healthTips, onGenerateTips, isGenerating, hasData }) => {
  const [isExpanded, setIsExpanded] = useState(false);

  const formatTips = (text) => {
    if (!text) return [];
    
    // Split by sections and format
    const sections = text.split('\n\n').map(section => section.trim()).filter(Boolean);
    
    return sections.map((section, index) => {
      if (section.includes('**') && (section.startsWith('🥗') || section.startsWith('💪') || section.startsWith('🔄') || section.startsWith('🍯') || section.startsWith('🌟') || section.startsWith('📝'))) {
        // This is a section header
        const lines = section.split('\n');
        const header = lines[0].replace(/\*\*/g, ''); // Remove markdown
        const content = lines.slice(1);
        
        return (
          <View key={index} style={styles.tipSection}>
            <Text style={styles.tipHeader}>{header}</Text>
            {content.map((line, lineIndex) => {
              const trimmedLine = line.trim();
              if (trimmedLine.startsWith('•')) {
                return (
                  <View key={lineIndex} style={styles.bulletPoint}>
                    <Text style={styles.bullet}>•</Text>
                    <Text style={styles.bulletText}>{trimmedLine.substring(1).trim()}</Text>
                  </View>
                );
              } else if (trimmedLine) {
                return (
                  <Text key={lineIndex} style={styles.tipText}>{trimmedLine}</Text>
                );
              }
              return null;
            })}
          </View>
        );
      } else {
        // Regular text section
        return (
          <View key={index} style={styles.tipSection}>
            <Text style={styles.tipText}>{section}</Text>
          </View>
        );
      }
    });
  };

  const handleToggleExpanded = () => {
    if (!healthTips && hasData) {
      onGenerateTips();
    }
    setIsExpanded(!isExpanded);
  };

  return (
    <View style={styles.container}>
      <TouchableOpacity 
        style={styles.header} 
        onPress={handleToggleExpanded}
        activeOpacity={0.7}
      >
        <View style={styles.headerContent}>
          <Ionicons name="nutrition" size={20} color="#27ae60" />
          <Text style={styles.title}>Health Tips</Text>
          {healthTips && (
            <View style={styles.badge}>
              <Text style={styles.badgeText}>AI</Text>
            </View>
          )}
        </View>
        
        <View style={styles.headerRight}>
          {isGenerating ? (
            <ActivityIndicator size={16} color="#27ae60" />
          ) : (
            <>
              {!healthTips && hasData && (
                <Text style={styles.generateText}>Tap to generate</Text>
              )}
              <Ionicons 
                name={isExpanded ? "chevron-up" : "chevron-down"} 
                size={20} 
                color="#666" 
              />
            </>
          )}
        </View>
      </TouchableOpacity>

      {isExpanded && (
        <View style={styles.content}>
          {isGenerating ? (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size={24} color="#27ae60" />
              <Text style={styles.loadingText}>Analyzing your nutrition...</Text>
            </View>
          ) : healthTips ? (
            <ScrollView 
              style={styles.tipsContainer} 
              showsVerticalScrollIndicator={false}
              nestedScrollEnabled={true}
            >
              {formatTips(healthTips.tips)}
              
              <View style={styles.footer}>
                <Text style={styles.generatedAt}>
                  Generated for {healthTips.date}
                </Text>
                <TouchableOpacity 
                  onPress={onGenerateTips} 
                  style={styles.refreshButton}
                >
                  <Ionicons name="refresh" size={16} color="#27ae60" />
                  <Text style={styles.refreshText}>Refresh Tips</Text>
                </TouchableOpacity>
              </View>
            </ScrollView>
          ) : hasData ? (
            <View style={styles.emptyState}>
              <Ionicons name="bulb-outline" size={40} color="#ccc" />
              <Text style={styles.emptyText}>Get Personalized Tips</Text>
              <Text style={styles.emptySubtext}>
                AI will analyze your food intake and suggest healthy improvements
              </Text>
              <TouchableOpacity 
                style={styles.generateButton} 
                onPress={onGenerateTips}
              >
                <Ionicons name="analytics" size={16} color="white" />
                <Text style={styles.generateButtonText}>Generate Health Tips</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <View style={styles.emptyState}>
              <Ionicons name="restaurant-outline" size={40} color="#ccc" />
              <Text style={styles.emptyText}>No Food Data</Text>
              <Text style={styles.emptySubtext}>
                Add some food entries to get personalized health tips
              </Text>
            </View>
          )}
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: 'white',
    borderRadius: 12,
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
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1a1a1a',
    marginLeft: 8,
    fontFamily: 'Inter-SemiBold',
  },
  badge: {
    backgroundColor: '#27ae60',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 8,
    marginLeft: 8,
  },
  badgeText: {
    fontSize: 10,
    fontWeight: 'bold',
    color: 'white',
    fontFamily: 'Inter-Bold',
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  generateText: {
    fontSize: 12,
    color: '#27ae60',
    marginRight: 4,
    fontFamily: 'Inter-Medium',
  },
  content: {
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
  },
  loadingContainer: {
    alignItems: 'center',
    padding: 24,
  },
  loadingText: {
    marginTop: 8,
    fontSize: 14,
    color: '#666',
    fontFamily: 'Inter-Medium',
  },
  tipsContainer: {
    maxHeight: 300,
    padding: 16,
  },
  tipSection: {
    marginBottom: 12,
  },
  tipHeader: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#1a1a1a',
    marginBottom: 6,
    fontFamily: 'Inter-Bold',
  },
  bulletPoint: {
    flexDirection: 'row',
    marginBottom: 4,
    paddingRight: 8,
  },
  bullet: {
    fontSize: 12,
    color: '#27ae60',
    marginRight: 6,
    fontWeight: 'bold',
    fontFamily: 'Inter-Bold',
  },
  bulletText: {
    fontSize: 12,
    color: '#333',
    flex: 1,
    lineHeight: 18,
    fontFamily: 'Inter-Regular',
  },
  tipText: {
    fontSize: 12,
    color: '#333',
    lineHeight: 18,
    marginBottom: 4,
    fontFamily: 'Inter-Regular',
  },
  footer: {
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  generatedAt: {
    fontSize: 10,
    color: '#999',
    fontFamily: 'Inter-Medium',
  },
  refreshButton: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  refreshText: {
    fontSize: 12,
    color: '#27ae60',
    marginLeft: 4,
    fontFamily: 'Inter-Medium',
  },
  emptyState: {
    alignItems: 'center',
    padding: 24,
  },
  emptyText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
    marginTop: 8,
    fontFamily: 'Inter-SemiBold',
  },
  emptySubtext: {
    fontSize: 12,
    color: '#999',
    textAlign: 'center',
    marginTop: 4,
    marginBottom: 16,
    fontFamily: 'Inter-Regular',
  },
  generateButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#27ae60',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  generateButtonText: {
    fontSize: 12,
    fontWeight: '600',
    color: 'white',
    marginLeft: 4,
    fontFamily: 'Inter-SemiBold',
  },
});

export default NutritionHealthTips;

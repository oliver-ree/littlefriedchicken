import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ActivityIndicator, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const HealthInsights = ({ insights, onGenerateInsights, isGenerating, hasData }) => {
  const [isExpanded, setIsExpanded] = useState(false);

  const formatInsights = (text) => {
    if (!text) return [];
    
    // Split by sections and format
    const sections = text.split('\n\n').map(section => section.trim()).filter(Boolean);
    
    return sections.map((section, index) => {
      if (section.includes('**') && (section.startsWith('🔬') || section.startsWith('🎯') || section.startsWith('💪') || section.startsWith('⚠️') || section.startsWith('🔗') || section.startsWith('🔍'))) {
        // This is a section header
        const lines = section.split('\n');
        const header = lines[0].replace(/\*\*/g, ''); // Remove markdown
        const content = lines.slice(1);
        
        return (
          <View key={index} style={styles.insightSection}>
            <Text style={styles.insightHeader}>{header}</Text>
            {content.map((line, lineIndex) => {
              const trimmedLine = line.trim();
              if (trimmedLine.startsWith('•')) {
                return (
                  <View key={lineIndex} style={styles.bulletPoint}>
                    <Text style={styles.bullet}>•</Text>
                    <Text style={styles.bulletText}>{trimmedLine.substring(1).trim()}</Text>
                  </View>
                );
              } else if (trimmedLine.match(/^\d+\./)) {
                // Numbered list
                return (
                  <View key={lineIndex} style={styles.bulletPoint}>
                    <Text style={styles.bullet}>{trimmedLine.split('.')[0]}.</Text>
                    <Text style={styles.bulletText}>{trimmedLine.substring(trimmedLine.indexOf('.') + 1).trim()}</Text>
                  </View>
                );
              } else if (trimmedLine) {
                return (
                  <Text key={lineIndex} style={styles.insightText}>{trimmedLine}</Text>
                );
              }
              return null;
            })}
          </View>
        );
      } else {
        // Regular text section
        return (
          <View key={index} style={styles.insightSection}>
            <Text style={styles.insightText}>{section}</Text>
          </View>
        );
      }
    });
  };

  const handleToggleExpanded = () => {
    if (!insights && hasData) {
      onGenerateInsights();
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
          <Ionicons name="analytics" size={20} color="#007AFF" />
          <Text style={styles.title}>Health Insights & Tips</Text>
          {insights && (
            <View style={styles.badge}>
              <Text style={styles.badgeText}>AI</Text>
            </View>
          )}
        </View>
        
        <View style={styles.headerRight}>
          {isGenerating ? (
            <ActivityIndicator size={16} color="#007AFF" />
          ) : (
            <>
              {!insights && hasData && (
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
              <ActivityIndicator size={24} color="#007AFF" />
              <Text style={styles.loadingText}>Analyzing your biomarkers...</Text>
            </View>
          ) : insights ? (
            <ScrollView 
              style={styles.insightsContainer} 
              showsVerticalScrollIndicator={false}
              nestedScrollEnabled={true}
            >
              {formatInsights(insights.insights)}
              
              <View style={styles.footer}>
                <Text style={styles.generatedAt}>
                  Analysis generated for {insights.analysisDate}
                </Text>
                <TouchableOpacity 
                  onPress={onGenerateInsights} 
                  style={styles.refreshButton}
                >
                  <Ionicons name="refresh" size={16} color="#007AFF" />
                  <Text style={styles.refreshText}>Refresh Analysis</Text>
                </TouchableOpacity>
              </View>
            </ScrollView>
          ) : hasData ? (
            <View style={styles.emptyState}>
              <Ionicons name="medical" size={40} color="#ccc" />
              <Text style={styles.emptyText}>Get Personalized Health Insights</Text>
              <Text style={styles.emptySubtext}>
                AI will analyze all your biomarkers and provide comprehensive health recommendations
              </Text>
              <TouchableOpacity 
                style={styles.generateButton} 
                onPress={onGenerateInsights}
              >
                <Ionicons name="analytics" size={16} color="white" />
                <Text style={styles.generateButtonText}>Generate Health Insights</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <View style={styles.emptyState}>
              <Ionicons name="medical-outline" size={40} color="#ccc" />
              <Text style={styles.emptyText}>No Biomarker Data</Text>
              <Text style={styles.emptySubtext}>
                Add biomarker data to get personalized health insights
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
    backgroundColor: '#007AFF',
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
    color: '#007AFF',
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
  insightsContainer: {
    maxHeight: 400,
    padding: 16,
  },
  insightSection: {
    marginBottom: 16,
  },
  insightHeader: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#1a1a1a',
    marginBottom: 8,
    fontFamily: 'Inter-Bold',
  },
  bulletPoint: {
    flexDirection: 'row',
    marginBottom: 6,
    paddingRight: 8,
  },
  bullet: {
    fontSize: 12,
    color: '#007AFF',
    marginRight: 8,
    fontWeight: 'bold',
    fontFamily: 'Inter-Bold',
    minWidth: 16,
  },
  bulletText: {
    fontSize: 12,
    color: '#333',
    flex: 1,
    lineHeight: 18,
    fontFamily: 'Inter-Regular',
  },
  insightText: {
    fontSize: 12,
    color: '#333',
    lineHeight: 18,
    marginBottom: 6,
    fontFamily: 'Inter-Regular',
  },
  footer: {
    marginTop: 16,
    paddingTop: 16,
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
    color: '#007AFF',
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
    backgroundColor: '#007AFF',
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

export default HealthInsights;

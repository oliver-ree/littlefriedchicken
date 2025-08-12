import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const ProgressInsights = ({ insights, onClose }) => {
  if (!insights) return null;

  const formatInsights = (text) => {
    // Split by bullet points and format
    const sections = text.split('\n\n').map(section => section.trim()).filter(Boolean);
    
    return sections.map((section, index) => {
      if (section.startsWith('📊') || section.startsWith('🎯') || section.startsWith('🚀') || section.startsWith('📈')) {
        // This is a section header
        const lines = section.split('\n');
        const header = lines[0];
        const content = lines.slice(1);
        
        return (
          <View key={index} style={styles.section}>
            <Text style={styles.sectionHeader}>{header}</Text>
            {content.map((line, lineIndex) => {
              const trimmedLine = line.trim();
              if (trimmedLine.startsWith('•')) {
                return (
                  <View key={lineIndex} style={styles.bulletPoint}>
                    <Text style={styles.bullet}>•</Text>
                    <Text style={styles.bulletText}>{trimmedLine.substring(1).trim()}</Text>
                  </View>
                );
              } else if (trimmedLine.startsWith('-')) {
                return (
                  <View key={lineIndex} style={styles.bulletPoint}>
                    <Text style={styles.bullet}>-</Text>
                    <Text style={styles.bulletText}>{trimmedLine.substring(1).trim()}</Text>
                  </View>
                );
              } else if (trimmedLine) {
                return (
                  <Text key={lineIndex} style={styles.bodyText}>{trimmedLine}</Text>
                );
              }
              return null;
            })}
          </View>
        );
      } else {
        // Regular text section
        return (
          <View key={index} style={styles.section}>
            <Text style={styles.bodyText}>{section}</Text>
          </View>
        );
      }
    });
  };

  return (
    <View style={styles.overlay}>
      <View style={styles.container}>
        <View style={styles.header}>
          <View style={styles.headerContent}>
            <Ionicons name="analytics" size={24} color="#007AFF" />
            <Text style={styles.title}>Progress Insights</Text>
          </View>
          <TouchableOpacity onPress={onClose} style={styles.closeButton}>
            <Ionicons name="close" size={24} color="#666" />
          </TouchableOpacity>
        </View>
        
        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
          {formatInsights(insights.insights)}
          
          <View style={styles.footer}>
            <Text style={styles.generatedAt}>
              Generated on {new Date(insights.generatedAt).toLocaleDateString('en-US', {
                month: 'short',
                day: 'numeric',
                hour: 'numeric',
                minute: '2-digit'
              })}
            </Text>
          </View>
        </ScrollView>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    zIndex: 1000,
    justifyContent: 'center',
    alignItems: 'center',
  },
  container: {
    width: '90%',
    maxHeight: '80%',
    backgroundColor: 'white',
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 8,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1a1a1a',
    marginLeft: 8,
    fontFamily: 'Inter-Bold',
  },
  closeButton: {
    padding: 4,
  },
  content: {
    padding: 20,
    maxHeight: 500,
  },
  section: {
    marginBottom: 16,
  },
  sectionHeader: {
    fontSize: 16,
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
    fontSize: 14,
    color: '#007AFF',
    marginRight: 8,
    fontWeight: 'bold',
    fontFamily: 'Inter-Bold',
  },
  bulletText: {
    fontSize: 14,
    color: '#333',
    flex: 1,
    lineHeight: 20,
    fontFamily: 'Inter-Regular',
  },
  bodyText: {
    fontSize: 14,
    color: '#333',
    lineHeight: 20,
    marginBottom: 6,
    fontFamily: 'Inter-Regular',
  },
  footer: {
    marginTop: 16,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
    alignItems: 'center',
  },
  generatedAt: {
    fontSize: 12,
    color: '#999',
    fontFamily: 'Inter-Medium',
  },
});

export default ProgressInsights;

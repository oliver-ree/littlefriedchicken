import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const GroupedBiomarkerCard = ({ 
  title, 
  description, 
  icon = 'body', 
  biomarkers = [],
  onExplore,
  navigation 
}) => {
  
  const getStatusFromValue = (value, ranges) => {
    if (value >= ranges.optimal[0] && value <= ranges.optimal[1]) {
      return { status: 'optimal', color: '#27ae60', text: 'Optimal' };
    } else if (value >= ranges.normal[0] && value <= ranges.normal[1]) {
      return { status: 'normal', color: '#f1c40f', text: 'Normal' };
    } else {
      return { status: 'suboptimal', color: '#e74c3c', text: 'Abnormal' };
    }
  };

  const calculateArrowPosition = (value, ranges) => {
    // Calculate position as percentage (0-100%)
    const totalRange = 100;
    const position = Math.max(0, Math.min(100, (value / totalRange) * 100));
    return position;
  };

  const BiomarkerRow = ({ biomarker }) => {
    const statusInfo = getStatusFromValue(biomarker.currentValue, biomarker.ranges);
    const arrowPosition = calculateArrowPosition(biomarker.currentValue, biomarker.ranges);

    // Determine which color should be at 100% opacity based on current status
    const getSegmentOpacity = (segmentType) => {
      if (statusInfo.status === 'suboptimal' && segmentType === 'red') return 1;
      if (statusInfo.status === 'normal' && segmentType === 'yellow') return 1;
      if (statusInfo.status === 'optimal' && segmentType === 'green') return 1;
      return 0.2;
    };

    return (
      <View style={styles.biomarkerRow}>
        <View style={styles.biomarkerHeader}>
          <Text style={styles.biomarkerTitle}>{biomarker.title}</Text>
          <Text style={[styles.statusText, { color: statusInfo.color }]}>
            {statusInfo.text}
          </Text>
        </View>
        
        {/* Color Bar with Arrow */}
        <View style={styles.indicatorContainer}>
          <View style={styles.colorBar}>
            {/* Red Zone */}
            <View style={[
              styles.colorSegment, 
              { 
                backgroundColor: `rgba(231, 76, 60, ${getSegmentOpacity('red')})`, 
                flex: 1 
              }
            ]} />
            {/* Yellow Zone */}
            <View style={[
              styles.colorSegment, 
              { 
                backgroundColor: `rgba(241, 196, 15, ${getSegmentOpacity('yellow')})`, 
                flex: 1 
              }
            ]} />
            {/* Green Zone */}
            <View style={[
              styles.colorSegment, 
              { 
                backgroundColor: `rgba(39, 174, 96, ${getSegmentOpacity('green')})`, 
                flex: 1 
              }
            ]} />
          </View>
          
          {/* Arrow Indicator */}
          <View 
            style={[
              styles.arrowContainer, 
              { left: `${arrowPosition}%` }
            ]}
          >
            <View style={styles.arrow} />
          </View>
        </View>
        
        {/* Value Display */}
        <View style={styles.valueContainer}>
          <Text style={styles.valueText}>
            {biomarker.value} {biomarker.unit}
          </Text>
        </View>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <View style={styles.iconContainer}>
            <Ionicons name={icon} size={20} color="#8B5CF6" />
          </View>
          <View style={styles.headerText}>
            <Text style={styles.title}>{title}</Text>
            <Text style={styles.description}>{description}</Text>
          </View>
        </View>
      </View>

      {/* Biomarker Rows */}
      <View style={styles.biomarkersContainer}>
        {biomarkers.map((biomarker) => (
          <BiomarkerRow key={biomarker.id} biomarker={biomarker} />
        ))}
      </View>

      {/* Explore Button */}
      <TouchableOpacity 
        style={styles.exploreButton} 
        onPress={() => navigation?.navigate('BiomarkerGroupDetail', {
          categoryName: title,
          categoryData: { description, biomarkers }
        })}
      >
        <Text style={styles.exploreText}>Explore</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 20,
    marginHorizontal: 16,
    marginVertical: 8,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 4,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    marginBottom: 24,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    flex: 1,
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#F3F0FF',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  headerText: {
    flex: 1,
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1a1a1a',
    marginBottom: 4,
    fontFamily: 'Inter-Bold',
  },
  description: {
    fontSize: 14,
    color: '#6B7280',
    lineHeight: 20,
    fontFamily: 'Inter-Regular',
  },
  biomarkersContainer: {
    marginBottom: 20,
  },
  biomarkerRow: {
    marginBottom: 20,
  },
  biomarkerHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  biomarkerTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: '#1a1a1a',
    fontFamily: 'Inter-SemiBold',
  },
  statusText: {
    fontSize: 13,
    fontWeight: '600',
    fontFamily: 'Inter-SemiBold',
  },
  indicatorContainer: {
    position: 'relative',
    marginBottom: 8,
  },
  colorBar: {
    flexDirection: 'row',
    height: 8,
    borderRadius: 4,
    overflow: 'hidden',
  },
  colorSegment: {
    height: '100%',
  },
  arrowContainer: {
    position: 'absolute',
    top: 8,
    marginLeft: -4, // Half of arrow width to center it
  },
  arrow: {
    width: 0,
    height: 0,
    borderLeftWidth: 4,
    borderRightWidth: 4,
    borderBottomWidth: 6,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    borderBottomColor: '#111111',
  },
  valueContainer: {
    alignItems: 'flex-end',
  },
  valueText: {
    fontSize: 13,
    color: '#6B7280',
    fontFamily: 'Inter-Medium',
  },
  exploreButton: {
    alignItems: 'center',
    paddingVertical: 12,
  },
  exploreText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#1a1a1a',
    fontFamily: 'Inter-SemiBold',
  },
});

export default GroupedBiomarkerCard;

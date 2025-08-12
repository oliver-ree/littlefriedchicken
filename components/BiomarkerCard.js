import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

const BiomarkerCard = ({ 
  title, 
  value, 
  unit = '', 
  ranges = { optimal: [0, 30], normal: [30, 70], suboptimal: [70, 100] },
  currentValue = 50,
  date = new Date().toLocaleDateString()
}) => {
  
  const getStatusFromValue = (value, ranges) => {
    if (value >= ranges.optimal[0] && value <= ranges.optimal[1]) {
      return { status: 'optimal', color: '#27ae60', text: 'Optimal' };
    } else if (value >= ranges.normal[0] && value <= ranges.normal[1]) {
      return { status: 'normal', color: '#f1c40f', text: 'Normal' };
    } else {
      return { status: 'suboptimal', color: '#e74c3c', text: 'Suboptimal' };
    }
  };

  const calculateArrowPosition = (value, ranges) => {
    // Calculate position as percentage (0-100%)
    const totalRange = 100;
    const position = Math.max(0, Math.min(100, (value / totalRange) * 100));
    return position;
  };

  const statusInfo = getStatusFromValue(currentValue, ranges);
  const arrowPosition = calculateArrowPosition(currentValue, ranges);

  // Determine which color should be at 100% opacity based on current status
  const getSegmentOpacity = (segmentType) => {
    if (statusInfo.status === 'suboptimal' && segmentType === 'red') return 1;
    if (statusInfo.status === 'normal' && segmentType === 'yellow') return 1;
    if (statusInfo.status === 'optimal' && segmentType === 'green') return 1;
    return 0.2;
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.date}>{date}</Text>
      </View>

      {/* Current Value */}
      <View style={styles.valueContainer}>
        <Text style={styles.value}>
          {value} <Text style={styles.unit}>{unit}</Text>
        </Text>
      </View>

      {/* Color Bar Indicator */}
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

      {/* Range Labels */}
      <View style={styles.rangeLabels}>
        <Text style={styles.rangeLabel}>Low</Text>
        <Text style={styles.rangeLabel}>Normal</Text>
        <Text style={styles.rangeLabel}>High</Text>
      </View>

      {/* Status */}
      <View style={styles.statusContainer}>
        <Text style={[styles.statusText, { color: statusInfo.color }]}>
          {statusInfo.text}
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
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
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1a1a1a',
    fontFamily: 'Inter-SemiBold',
  },
  date: {
    fontSize: 12,
    color: '#666',
    fontFamily: 'Inter-Regular',
  },
  valueContainer: {
    alignItems: 'center',
    marginBottom: 16,
  },
  value: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1a1a1a',
    fontFamily: 'Inter-Bold',
  },
  unit: {
    fontSize: 16,
    fontWeight: 'normal',
    color: '#666',
    fontFamily: 'Inter-Regular',
  },
  indicatorContainer: {
    position: 'relative',
    marginBottom: 8,
  },
  colorBar: {
    flexDirection: 'row',
    height: 12,
    borderRadius: 6,
    overflow: 'hidden',
  },
  colorSegment: {
    height: '100%',
  },
  arrowContainer: {
    position: 'absolute',
    top: 12,
    marginLeft: -6, // Half of arrow width to center it
  },
  arrow: {
    width: 0,
    height: 0,
    borderLeftWidth: 6,
    borderRightWidth: 6,
    borderBottomWidth: 8,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    borderBottomColor: '#111111',
  },
  rangeLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
    paddingHorizontal: 4,
  },
  rangeLabel: {
    fontSize: 10,
    color: '#999',
    fontFamily: 'Inter-Regular',
  },
  statusContainer: {
    alignItems: 'center',
  },
  statusText: {
    fontSize: 14,
    fontWeight: '600',
    fontFamily: 'Inter-SemiBold',
  },
});

export default BiomarkerCard;

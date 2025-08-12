import React, { useEffect, useRef } from 'react';
import { View, Animated, Dimensions, Text, StyleSheet } from 'react-native';

const { width, height } = Dimensions.get('window');

const EmojiConfetti = ({ emoji, isVisible, onComplete, startPosition }) => {
  const fadeValue = useRef(new Animated.Value(0)).current;
  
  // Use card position or fallback to screen center
  const centerX = startPosition?.x || width / 2;
  const centerY = startPosition?.y || height / 2;
  
  const animatedValues = useRef(
    Array.from({ length: 20 }, (_, i) => ({
      id: i,
      translateX: new Animated.Value(0), // Start from center (0,0)
      translateY: new Animated.Value(0), // Start from center (0,0)
      rotate: new Animated.Value(0),
      scale: new Animated.Value(0),
      opacity: new Animated.Value(1),
    }))
  ).current;

  useEffect(() => {
    if (isVisible) {
      startAnimation();
    }
  }, [isVisible]);

  const startAnimation = () => {
    // Instant BOOM - no fade in, immediately visible
    fadeValue.setValue(1);

    // Create explosive animation for each particle
    const animations = animatedValues.map((particle, index) => {
      // Calculate explosion angle (evenly distributed in 360 degrees)
      const angle = (index / animatedValues.length) * 2 * Math.PI;
      
      // Random explosion force (distance from center)
      const explosionForce = 150 + Math.random() * 200; // 150-350px from center
      
      // Calculate final position relative to center (particles start at 0,0)
      const finalX = Math.cos(angle) * explosionForce;
      const finalY = Math.sin(angle) * explosionForce;
      
      // Add some randomness to make it less perfect
      const randomOffsetX = (Math.random() - 0.5) * 100;
      const randomOffsetY = (Math.random() - 0.5) * 100;
      
      // Random rotation (multiple spins)
      const rotationEnd = (Math.random() - 0.5) * 720; // Reduced for faster animation
      
      // Very fast stagger for instant explosion feel
      const delay = index * 10; // Super fast stagger

      return Animated.parallel([
        // Instant scale up with spring
        Animated.spring(particle.scale, {
          toValue: 0.8 + Math.random() * 0.4, // 0.8 to 1.2 scale
          tension: 150,
          friction: 8,
          delay,
          useNativeDriver: true,
        }),
        // Explosive movement - fast burst then slow down
        Animated.sequence([
          // Fast explosion burst (400ms)
          Animated.timing(particle.translateX, {
            toValue: finalX + randomOffsetX,
            duration: 400,
            delay,
            useNativeDriver: true,
          }),
        ]),
        Animated.sequence([
          // Fast explosion burst (400ms)
          Animated.timing(particle.translateY, {
            toValue: finalY + randomOffsetY,
            duration: 400,
            delay,
            useNativeDriver: true,
          }),
          // Gravity fall (600ms)
          Animated.timing(particle.translateY, {
            toValue: (finalY + randomOffsetY) + 200,
            duration: 600,
            useNativeDriver: true,
          }),
        ]),
        // Spin throughout entire animation
        Animated.timing(particle.rotate, {
          toValue: rotationEnd,
          duration: 1000,
          delay,
          useNativeDriver: true,
        }),
        // Fade out in final phase
        Animated.sequence([
          Animated.delay(delay + 700), // Start fading at 700ms
          Animated.timing(particle.opacity, {
            toValue: 0,
            duration: 300,
            useNativeDriver: true,
          }),
        ]),
      ]);
    });

    // Start all animations
    Animated.parallel(animations).start(() => {
      // Reset all values for next time
      animatedValues.forEach(particle => {
        particle.translateX.setValue(0); // Reset to center
        particle.translateY.setValue(0); // Reset to center
        particle.rotate.setValue(0);
        particle.scale.setValue(0);
        particle.opacity.setValue(1);
      });
      
      // Instant hide when done
      fadeValue.setValue(0);
      if (onComplete) {
        onComplete();
      }
    });
  };

  if (!isVisible) {
    return null;
  }

  return (
    <Animated.View 
      style={[
        styles.container,
        {
          opacity: fadeValue,
        }
      ]}
      pointerEvents="none"
    >
      {animatedValues.map((particle, index) => (
        <Animated.View
          key={particle.id}
          style={[
            styles.particle,
            {
              left: centerX, // Position at explosion center
              top: centerY,  // Position at explosion center
              transform: [
                { translateX: particle.translateX },
                { translateY: particle.translateY },
                { 
                  rotate: particle.rotate.interpolate({
                    inputRange: [0, 360],
                    outputRange: ['0deg', '360deg'],
                  })
                },
                { scale: particle.scale },
              ],
              opacity: particle.opacity,
            },
          ]}
        >
          <Text style={styles.emoji}>{emoji}</Text>
        </Animated.View>
      ))}
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 1000,
  },
  particle: {
    position: 'absolute',
    // Will be positioned dynamically based on startPosition
  },
  emoji: {
    fontSize: 30,
    textAlign: 'center',
  },
});

export default EmojiConfetti;

import React, { useEffect, useRef } from 'react';
import { 
  View, 
  Animated, 
  Easing, 
  StyleSheet, 
  Text, 
  Dimensions 
} from 'react-native';

const { width: screenWidth } = Dimensions.get('window');

interface LoadingSpinnerProps {
  size?: 'small' | 'medium' | 'large' | 'xlarge';
  color?: string;
  text?: string;
  showProgress?: boolean;
  progress?: number;
  type?: 'spinner' | 'dots' | 'pulse';
}

const LoadingSpinner: React.FC<LoadingSpinnerProps> = React.memo(({
  size = 'medium',
  color = '#E91E63',
  text,
  showProgress = false,
  progress = 0,
  type = 'spinner'
}) => {
  const spinValue = useRef(new Animated.Value(0)).current;
  const pulseValue = useRef(new Animated.Value(1)).current;
  const dotScale1 = useRef(new Animated.Value(1)).current;
  const dotScale2 = useRef(new Animated.Value(1)).current;
  const dotScale3 = useRef(new Animated.Value(1)).current;

  const getSize = () => {
    switch (size) {
      case 'small': return screenWidth < 375 ? 24 : 28;
      case 'large': return screenWidth < 375 ? 48 : 56;
      case 'xlarge': return screenWidth < 375 ? 64 : 72;
      default: return screenWidth < 375 ? 36 : 40;
    }
  };

  const getStrokeWidth = () => {
    switch (size) {
      case 'small': return 2;
      case 'large': return 4;
      case 'xlarge': return 5;
      default: return 3;
    }
  };

  useEffect(() => {
    if (type === 'spinner') {
      const spinAnimation = Animated.loop(
        Animated.timing(spinValue, {
          toValue: 1,
          duration: 1200,
          easing: Easing.linear,
          useNativeDriver: true,
        })
      );
      spinAnimation.start();
      return () => spinAnimation.stop();
    } else if (type === 'pulse') {
      const pulseAnimation = Animated.loop(
        Animated.sequence([
          Animated.timing(pulseValue, {
            toValue: 1.2,
            duration: 600,
            useNativeDriver: true,
          }),
          Animated.timing(pulseValue, {
            toValue: 1,
            duration: 600,
            useNativeDriver: true,
          }),
        ])
      );
      pulseAnimation.start();
      return () => pulseAnimation.stop();
    } else if (type === 'dots') {
      const createDotAnimation = (dot: Animated.Value, delay: number) => {
        return Animated.loop(
          Animated.sequence([
            Animated.delay(delay),
            Animated.timing(dot, {
              toValue: 1.4,
              duration: 400,
              useNativeDriver: true,
            }),
            Animated.timing(dot, {
              toValue: 1,
              duration: 400,
              useNativeDriver: true,
            }),
          ])
        );
      };

      const anim1 = createDotAnimation(dotScale1, 0);
      const anim2 = createDotAnimation(dotScale2, 200);
      const anim3 = createDotAnimation(dotScale3, 400);

      anim1.start();
      anim2.start();
      anim3.start();

      return () => {
        anim1.stop();
        anim2.stop();
        anim3.stop();
      };
    }
  }, [type]);

  const spin = spinValue.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg']
  });

  const containerSize = getSize();
  const strokeWidth = getStrokeWidth();
  const radius = (containerSize - strokeWidth) / 2;

  const renderSpinner = () => {
    switch (type) {
      case 'dots':
        return (
          <View style={styles.dotsContainer}>
            <Animated.View 
              style={[
                styles.dot,
                { 
                  backgroundColor: color,
                  transform: [{ scale: dotScale1 }]
                }
              ]} 
            />
            <Animated.View 
              style={[
                styles.dot,
                { 
                  backgroundColor: color,
                  transform: [{ scale: dotScale2 }]
                }
              ]} 
            />
            <Animated.View 
              style={[
                styles.dot,
                { 
                  backgroundColor: color,
                  transform: [{ scale: dotScale3 }]
                }
              ]} 
            />
          </View>
        );
      
      case 'pulse':
        return (
          <Animated.View
            style={[
              styles.pulseCircle,
              {
                width: containerSize,
                height: containerSize,
                backgroundColor: color,
                borderRadius: containerSize / 2,
                transform: [{ scale: pulseValue }],
                opacity: pulseValue.interpolate({
                  inputRange: [1, 1.2],
                  outputRange: [0.7, 1]
                })
              }
            ]}
          />
        );

      default:
        return (
          <>
            <View style={[
              styles.backgroundCircle,
              {
                width: containerSize,
                height: containerSize,
                borderWidth: strokeWidth,
                borderColor: `${color}20`,
                borderRadius: containerSize / 2,
              }
            ]} />
            <Animated.View
              style={[
                styles.spinner,
                {
                  width: containerSize,
                  height: containerSize,
                  borderWidth: strokeWidth,
                  borderColor: color,
                  borderRightColor: 'transparent',
                  borderRadius: containerSize / 2,
                  transform: [{ rotate: spin }],
                },
              ]}
            />
          </>
        );
    }
  };

  return (
    <View style={styles.container}>
      <View style={[styles.spinnerContainer, { width: containerSize, height: containerSize }]}>
        {renderSpinner()}
      </View>

      {text && (
        <Text style={[
          styles.text,
          { 
            color,
            fontSize: size === 'small' ? 12 : size === 'large' ? 16 : 14
          }
        ]}>
          {text}
        </Text>
      )}

      {showProgress && (
        <Text style={[
          styles.progressText,
          { fontSize: size === 'small' ? 10 : 12 }
        ]}>
          {Math.round(progress * 100)}%
        </Text>
      )}
    </View>
  );
});

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  spinnerContainer: {
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  backgroundCircle: {
    position: 'absolute',
  },
  spinner: {
    position: 'absolute',
  },
  pulseCircle: {
    position: 'absolute',
  },
  dotsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  text: {
    marginTop: 12,
    textAlign: 'center',
    fontWeight: '500',
    maxWidth: 200,
  },
  progressText: {
    marginTop: 8,
    fontWeight: 'bold',
    color: '#666',
  },
});

export default LoadingSpinner;
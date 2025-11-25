import React, { useState } from 'react';
import { 
  Image, 
  StyleSheet, 
  ImageStyle, 
  View, 
  ActivityIndicator,
  Animated 
} from 'react-native';
import LoadingSpinner from './LoadingSpinner';

interface OptimizedImageProps {
  source: number | { uri: string };
  style?: ImageStyle;
  resizeMode?: 'cover' | 'contain' | 'stretch' | 'repeat' | 'center';
  fadeDuration?: number;
}

const OptimizedImage: React.FC<OptimizedImageProps> = React.memo(({
  source,
  style,
  resizeMode = 'cover',
  fadeDuration = 300
}) => {
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);
  const fadeAnim = React.useRef(new Animated.Value(0)).current;

  const handleLoadStart = () => {
    setIsLoading(true);
    setHasError(false);
  };

  const handleLoadEnd = () => {
    setIsLoading(false);
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: fadeDuration,
      useNativeDriver: true,
    }).start();
  };

  const handleError = () => {
    setIsLoading(false);
    setHasError(true);
  };

  if (hasError) {
    return (
      <View style={[styles.errorContainer, style]}>
        <Text style={styles.errorText}>🖼️</Text>
      </View>
    );
  }

  return (
    <View style={[styles.container, style]}>
      {isLoading && (
        <View style={styles.loadingContainer}>
          <LoadingSpinner 
            size="small" 
            type="dots"
            color="#E91E63" 
          />
        </View>
      )}
      
      <Animated.Image
        source={source}
        style={[
          styles.image,
          style,
          { opacity: fadeAnim }
        ]}
        resizeMode={resizeMode}
        onLoadStart={handleLoadStart}
        onLoadEnd={handleLoadEnd}
        onError={handleError}
        fadeDuration={0}
      />
    </View>
  );
});

const styles = StyleSheet.create({
  container: {
    position: 'relative',
    overflow: 'hidden',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  loadingContainer: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#f5f5f5',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1,
  },
  errorContainer: {
    backgroundColor: '#f0f0f0',
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorText: {
    fontSize: 24,
    color: '#ccc',
  },
});

export default OptimizedImage;
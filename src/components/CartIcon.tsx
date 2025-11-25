import React, { useEffect, useRef } from 'react';
import { 
  View, 
  Text, 
  TouchableOpacity, 
  StyleSheet,
  Animated,
  Dimensions 
} from 'react-native';
import { useCart } from '../contexts/CartContext';

const { width: screenWidth } = Dimensions.get('window');

interface CartIconProps {
  onPress: () => void;
}

const CartIcon: React.FC<CartIconProps> = React.memo(({ onPress }) => {
  const { getItemCount, state } = useCart();
  const itemCount = getItemCount();
  const scaleAnim = useRef(new Animated.Value(0)).current;
  const bounceAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (itemCount > 0) {
  
      Animated.sequence([
        Animated.timing(scaleAnim, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        }),
        Animated.spring(bounceAnim, {
          toValue: 1.2,
          friction: 3,
          tension: 200,
          useNativeDriver: true,
        }),
        Animated.spring(bounceAnim, {
          toValue: 1,
          friction: 3,
          tension: 200,
          useNativeDriver: true,
        })
      ]).start();
    } else {
      scaleAnim.setValue(0);
    }
  }, [itemCount]);

  const badgeScale = scaleAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 1]
  });

  const totalItems = state.items.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <TouchableOpacity 
      onPress={onPress} 
      style={styles.container}
      activeOpacity={0.6}
    >
      <View style={styles.iconContainer}>
        <View style={styles.iconBackground}>
          <Text style={styles.icon}>🛒</Text>
        </View>
        
        {totalItems > 0 && (
          <Animated.View 
            style={[
              styles.badge,
              {
                transform: [
                  { scale: badgeScale },
                  { scale: bounceAnim }
                ]
              }
            ]}
          >
            <Text style={styles.badgeText}>
              {totalItems > 99 ? '99+' : totalItems}
            </Text>
          </Animated.View>
        )}
        
        {/* Indicador de precio total */}
        {state.total > 0 && (
          <View style={styles.totalIndicator}>
            <Text style={styles.totalText}>
              ${state.total.toFixed(2)}
            </Text>
          </View>
        )}
      </View>
    </TouchableOpacity>
  );
});

const styles = StyleSheet.create({
  container: {
    padding: 12,
    marginRight: -8,
  },
  iconContainer: {
    position: 'relative',
    alignItems: 'center',
  },
  iconBackground: {
    backgroundColor: '#FF4081',
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#FF4081',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  icon: {
    fontSize: 20,
    color: 'white',
  },
  badge: {
    position: 'absolute',
    top: -4,
    right: -4,
    backgroundColor: '#FF1744',
    borderRadius: 12,
    minWidth: 24,
    height: 24,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'white',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 3,
    elevation: 4,
  },
  badgeText: {
    color: 'white',
    fontSize: 12,
    fontWeight: 'bold',
    textAlign: 'center',
    paddingHorizontal: 6,
  },
  totalIndicator: {
    position: 'absolute',
    bottom: -20,
    backgroundColor: 'rgba(0,0,0,0.8)',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
  },
  totalText: {
    color: 'white',
    fontSize: 10,
    fontWeight: 'bold',
  },
});

export default CartIcon;
import React, { useCallback, useRef } from 'react';
import { 
  View, 
  Text, 
  TouchableOpacity, 
  StyleSheet,
  Alert,
  Animated,
  Dimensions,
  Platform 
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { Donut } from '../types';
import OptimizedImage from './OptimizedImage';
import { useCart } from '../contexts/CartContext';
import { RootStackParamList } from '../../App';

const { width: screenWidth, height: screenHeight } = Dimensions.get('window');
const isTablet = screenWidth >= 768;
const isSmallDevice = screenWidth < 375;

interface DonutCardProps {
  donut: Donut;
}

type NavigationProp = StackNavigationProp<RootStackParamList, 'Home'>;

const DonutCard: React.FC<DonutCardProps> = React.memo(({ donut }) => {
  const navigation = useNavigation<NavigationProp>();
  const { addToCart, state } = useCart();
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const opacityAnim = useRef(new Animated.Value(1)).current;

  const cartItem = state.items.find(item => item.donut.id === donut.id);
  const quantityInCart = cartItem?.quantity || 0;

  const handleAddToCart = useCallback(() => {

    Animated.sequence([
      Animated.timing(scaleAnim, {
        toValue: 0.9,
        duration: 100,
        useNativeDriver: true,
      }),
      Animated.timing(scaleAnim, {
        toValue: 1,
        duration: 100,
        useNativeDriver: true,
      })
    ]).start();

    addToCart(donut);
    

    if (Platform.OS === 'ios') {
  
    }
    
    Alert.alert(
      '🎉 ¡Agregado al carrito!',
      `${donut.name} se agregó a tu pedido`,
      [
        { 
          text: 'Seguir comprando', 
          style: 'cancel' 
        },
        { 
          text: 'Ver carrito', 
          onPress: () => navigation.navigate('Cart'),
          style: 'default'
        }
      ]
    );
  }, [donut, addToCart, navigation, scaleAnim]);

  const handlePressCard = useCallback(() => {

    Animated.sequence([
      Animated.timing(opacityAnim, {
        toValue: 0.8,
        duration: 100,
        useNativeDriver: true,
      }),
      Animated.timing(opacityAnim, {
        toValue: 1,
        duration: 100,
        useNativeDriver: true,
      })
    ]).start();

    navigation.navigate('DonutDetail', { donut });
  }, [donut, navigation, opacityAnim]);

  const getCardStyles = () => {
    if (isTablet) {
      return {
        container: styles.containerTablet,
        image: styles.imageTablet,
        info: styles.infoTablet,
        name: styles.nameTablet,
        description: styles.descriptionTablet,
        price: styles.priceTablet,
      };
    } else if (isSmallDevice) {
      return {
        container: styles.containerSmall,
        image: styles.imageSmall,
        info: styles.infoSmall,
        name: styles.nameSmall,
        description: styles.descriptionSmall,
        price: styles.priceSmall,
      };
    }
    return {
      container: styles.container,
      image: styles.image,
      info: styles.info,
      name: styles.name,
      description: styles.description,
      price: styles.price,
    };
  };

  const stylesheet = getCardStyles();

  return (
    <Animated.View 
      style={[
        stylesheet.container,
        {
          transform: [{ scale: scaleAnim }],
          opacity: opacityAnim
        }
      ]}
    >
      <TouchableOpacity 
        onPress={handlePressCard}
        activeOpacity={0.7}
        style={styles.touchable}
      >
        {/* Badge de cantidad en carrito */}
        {quantityInCart > 0 && (
          <View style={styles.quantityBadge}>
            <Text style={styles.quantityText}>{quantityInCart}</Text>
          </View>
        )}

        {/* Imagen con gradiente overlay */}
        <View style={styles.imageContainer}>
          <OptimizedImage
            source={donut.image}
            style={stylesheet.image}
            resizeMode="cover"
          />
          <View style={styles.imageOverlay} />
          
          {/* Categoría */}
          <View style={styles.categoryBadge}>
            <Text style={styles.categoryText}>
              {donut.category.toUpperCase()}
            </Text>
          </View>
        </View>
        
        {/* Información */}
        <View style={stylesheet.info}>
          <Text style={stylesheet.name} numberOfLines={2}>
            {donut.name}
          </Text>
          <Text style={stylesheet.description} numberOfLines={2}>
            {donut.description}
          </Text>
          
          {/* Rating y Precio */}
          <View style={styles.metaContainer}>
            <View style={styles.ratingContainer}>
              <Text style={styles.ratingIcon}>⭐</Text>
              <Text style={styles.ratingText}>{donut.rating}</Text>
            </View>
            <Text style={stylesheet.price}>${donut.price.toFixed(2)}</Text>
          </View>
          
          {/* Botón de acción */}
          <TouchableOpacity 
            style={[
              styles.button,
              quantityInCart > 0 && styles.buttonActive
            ]} 
            onPress={handleAddToCart}
            activeOpacity={0.8}
          >
            <Text style={styles.buttonText}>
              {quantityInCart > 0 ? `Agregar otro` : 'Agregar'}
            </Text>
            <Text style={styles.buttonPlus}>+</Text>
          </TouchableOpacity>
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
});

const baseStyles = {
  container: {
    backgroundColor: 'white',
    borderRadius: 20,
    margin: 8,
    padding: 0,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.1,
    shadowRadius: 16,
    elevation: 8,
    overflow: 'hidden' as const,
  },
  image: {
    width: '100%',
    height: 120,
  },
  info: {
    padding: 16,
  },
  name: {
    fontSize: 16,
    fontWeight: '700' as const,
    color: '#1a1a1a',
    marginBottom: 6,
    lineHeight: 20,
  },
  description: {
    fontSize: 13,
    color: '#666',
    lineHeight: 16,
    marginBottom: 12,
  },
  price: {
    fontSize: 18,
    fontWeight: '800' as const,
    color: '#E91E63',
  },
};

const styles = StyleSheet.create({
  ...baseStyles,
  

  containerTablet: {
    ...baseStyles.container,
    margin: 12,
    borderRadius: 24,
  },
  imageTablet: {
    ...baseStyles.image,
    height: 160,
  },
  infoTablet: {
    ...baseStyles.info,
    padding: 20,
  },
  nameTablet: {
    ...baseStyles.name,
    fontSize: 18,
    lineHeight: 22,
  },
  descriptionTablet: {
    ...baseStyles.description,
    fontSize: 14,
    lineHeight: 18,
  },
  priceTablet: {
    ...baseStyles.price,
    fontSize: 20,
  },


  containerSmall: {
    ...baseStyles.container,
    margin: 6,
    borderRadius: 16,
  },
  imageSmall: {
    ...baseStyles.image,
    height: 100,
  },
  infoSmall: {
    ...baseStyles.info,
    padding: 12,
  },
  nameSmall: {
    ...baseStyles.name,
    fontSize: 14,
    lineHeight: 18,
  },
  descriptionSmall: {
    ...baseStyles.description,
    fontSize: 12,
    lineHeight: 14,
  },
  priceSmall: {
    ...baseStyles.price,
    fontSize: 16,
  },


  touchable: {
    flex: 1,
  },
  imageContainer: {
    position: 'relative',
  },
  imageOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.03)',
  },
  categoryBadge: {
    position: 'absolute',
    top: 12,
    left: 12,
    backgroundColor: 'rgba(255,255,255,0.95)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  categoryText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#E91E63',
    letterSpacing: 0.5,
  },
  quantityBadge: {
    position: 'absolute',
    top: 12,
    right: 12,
    backgroundColor: '#4CAF50',
    width: 24,
    height: 24,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 3,
    elevation: 4,
  },
  quantityText: {
    color: 'white',
    fontSize: 12,
    fontWeight: 'bold',
  },
  metaContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF9C4',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  ratingIcon: {
    fontSize: 12,
    marginRight: 4,
  },
  ratingText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#FF8F00',
  },
  button: {
    backgroundColor: '#E91E63',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
    shadowColor: '#E91E63',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  buttonActive: {
    backgroundColor: '#C2185B',
  },
  buttonText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '600',
  },
  buttonPlus: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
  },
});


export const getDonutCardLayout = (screenWidth: number) => {
  if (screenWidth >= 1024) {
    return { numColumns: 3, cardWidth: (screenWidth - 96) / 3 };
  } else if (screenWidth >= 768) {
    return { numColumns: 2, cardWidth: (screenWidth - 72) / 2 };
  } else if (screenWidth >= 414) {
    return { numColumns: 2, cardWidth: (screenWidth - 48) / 2 };
  } else {
    return { numColumns: 1, cardWidth: screenWidth - 32 };
  }
};

export default DonutCard;
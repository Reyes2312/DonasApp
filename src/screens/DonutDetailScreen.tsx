import React, { useMemo, useCallback, useRef } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  Dimensions,
  Alert,
  Animated,
  Share,
  StatusBar,
  Platform
} from 'react-native';
import { RouteProp, useRoute, useNavigation } from '@react-navigation/native';
import { RootStackParamList } from '../../App';
import { useCart } from '../contexts/CartContext';
import { useImageLoader } from '../hooks/useImageLoader';
import OptimizedImage from '../components/OptimizedImage';
import LoadingSpinner from '../components/LoadingSpinner';

type DonutDetailRouteProp = RouteProp<RootStackParamList, 'DonutDetail'>;

const { width: screenWidth, height: screenHeight } = Dimensions.get('window');
const isTablet = screenWidth >= 768;
const isSmallDevice = screenHeight < 700;


const STATUS_BAR_HEIGHT = Platform.OS === 'ios' ? (screenHeight >= 812 ? 44 : 20) : StatusBar.currentHeight || 24;

type NavigationProp = StackNavigationProp<RootStackParamList, 'DonutDetail'>;

const DonutDetailScreen: React.FC = React.memo(() => {
  const route = useRoute<DonutDetailRouteProp>();
  const navigation = useNavigation();
  const { donut } = route.params;
  const { addToCart, state, getItemQuantity } = useCart();
  
  const scrollY = useRef(new Animated.Value(0)).current;
  const { isLoading, error, retry, optimizedSize } = useImageLoader(donut.image, {
    optimizeForScreen: true,
    maxWidth: screenWidth
  });

  const quantityInCart = getItemQuantity(donut.id);

  const imageHeight = scrollY.interpolate({
    inputRange: [-100, 0, 100],
    outputRange: [screenWidth * 1.2, screenWidth * 0.8, screenWidth * 0.6],
    extrapolate: 'clamp',
  });

  const headerOpacity = scrollY.interpolate({
    inputRange: [0, 80, 160],
    outputRange: [0, 0.7, 1],
    extrapolate: 'clamp',
  });

  const headerTranslateY = scrollY.interpolate({
    inputRange: [0, 100],
    outputRange: [-20, 0],
    extrapolate: 'clamp',
  });

  const handleAddToCart = useCallback(() => {
    addToCart(donut);
    
    Alert.alert(
      '🎉 ¡Agregado al carrito!',
      `${donut.name} se agregó a tu pedido${quantityInCart > 0 ? ` (${quantityInCart + 1} en total)` : ''}`,
      [
        { 
          text: 'Seguir viendo', 
          style: 'cancel' 
        },
        { 
          text: 'Ver carrito', 
          onPress: () => navigation.navigate('Cart'),
          style: 'default'
        }
      ]
    );
  }, [donut, addToCart, navigation, quantityInCart]);

  const handleBuyNow = useCallback(() => {
    if (quantityInCart === 0) {
      addToCart(donut);
    }
    navigation.navigate('Cart');
  }, [donut, addToCart, navigation, quantityInCart]);

  const handleShare = useCallback(async () => {
    try {
      await Share.share({
        message: `¡Mira esta deliciosa ${donut.name}!
Precio: $${donut.price}
Rating: ⭐ ${donut.rating}/5

¡Descubre más donas en nuestra app! 🍩`,
        title: donut.name
      });
    } catch (error) {
      console.warn('Error sharing:', error);
    }
  }, [donut]);

  const handleBack = useCallback(() => {
    navigation.goBack();
  }, [navigation]);

  if (error && !isLoading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.errorContainer}>
          <Text style={styles.errorEmoji}>🍩</Text>
          <Text style={styles.errorTitle}>Error cargando la dona</Text>
          <Text style={styles.errorSubtitle}>
            No pudimos cargar los detalles de esta deliciosa dona
          </Text>
          <TouchableOpacity style={styles.retryButton} onPress={retry}>
            <Text style={styles.retryButtonText}>Reintentar</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.backButton} onPress={handleBack}>
            <Text style={styles.backButtonText}>Volver al catálogo</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />
      
      {/* Header animado - MEJORADO */}
      <Animated.View style={[
        styles.header,
        { 
          opacity: headerOpacity,
          transform: [{ translateY: headerTranslateY }]
        }
      ]}>
        <SafeAreaView style={styles.safeAreaHeader}>
          <View style={styles.headerContent}>
            <TouchableOpacity 
              style={[
                styles.backButtonHeader,
                isSmallDevice && styles.backButtonHeaderSmall
              ]} 
              onPress={handleBack}
            >
              <Text style={styles.backButtonHeaderText}>←</Text>
            </TouchableOpacity>
            <Text style={[
              styles.headerTitle,
              isSmallDevice && styles.headerTitleSmall
            ]} numberOfLines={1}>
              {donut.name}
            </Text>
            <TouchableOpacity 
              style={[
                styles.shareButton,
                isSmallDevice && styles.shareButtonSmall
              ]} 
              onPress={handleShare}
            >
              <Text style={styles.shareButtonText}>↗</Text>
            </TouchableOpacity>
          </View>
        </SafeAreaView>
      </Animated.View>

      <ScrollView 
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
        scrollEventThrottle={16}
        onScroll={Animated.event(
          [{ nativeEvent: { contentOffset: { y: scrollY } } }],
          { useNativeDriver: false }
        )}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Imagen hero con parallax */}
        <Animated.View style={[styles.imageContainer, { height: imageHeight }]}>
          {isLoading ? (
            <View style={[styles.image, styles.loadingImage]}>
              <LoadingSpinner 
                size="large" 
                color="#E91E63" 
                text="Cargando dona..." 
                type="pulse"
              />
            </View>
          ) : (
            <OptimizedImage
              source={donut.image}
              style={styles.image}
              resizeMode="cover"
            />
          )}
          
          {/* Overlay de gradiente */}
          <View style={styles.imageOverlay} />
          
          {/* Badge de categoría */}
          <View style={[
            styles.categoryBadge,
            isSmallDevice && styles.categoryBadgeSmall
          ]}>
            <Text style={[
              styles.categoryText,
              isSmallDevice && styles.categoryTextSmall
            ]}>
              {donut.category.toUpperCase()}
            </Text>
          </View>
        </Animated.View>

        {/* Contenido principal */}
        <View style={[
          styles.content,
          isSmallDevice && styles.contentSmall
        ]}>
          {/* Información principal */}
          <View style={[
            styles.mainInfo,
            isSmallDevice && styles.mainInfoSmall
          ]}>
            <Text style={[
              styles.name,
              isSmallDevice && styles.nameSmall,
              isTablet && styles.nameTablet
            ]}>{donut.name}</Text>
            <Text style={[
              styles.description,
              isSmallDevice && styles.descriptionSmall
            ]}>{donut.description}</Text>
            
            {/* Rating y detalles */}
            <View style={[
              styles.metaContainer,
              isSmallDevice && styles.metaContainerSmall
            ]}>
              <View style={styles.ratingContainer}>
                <Text style={styles.ratingIcon}>⭐</Text>
                <Text style={[
                  styles.ratingText,
                  isSmallDevice && styles.ratingTextSmall
                ]}>{donut.rating}/5</Text>
              </View>
              
              <View style={styles.caloriesContainer}>
                <Text style={styles.caloriesIcon}>🔥</Text>
                <Text style={[
                  styles.caloriesText,
                  isSmallDevice && styles.caloriesTextSmall
                ]}>{donut.calories} cal</Text>
              </View>
              
              {quantityInCart > 0 && (
                <View style={styles.inCartIndicator}>
                  <Text style={[
                    styles.inCartText,
                    isSmallDevice && styles.inCartTextSmall
                  ]}>
                    {quantityInCart} en carrito
                  </Text>
                </View>
              )}
            </View>
          </View>

          {/* Precio y acciones */}
          <View style={[
            styles.priceSection,
            isSmallDevice && styles.priceSectionSmall
          ]}>
            <View style={styles.priceContainer}>
              <Text style={[
                styles.price,
                isSmallDevice && styles.priceSmall,
                isTablet && styles.priceTablet
              ]}>${donut.price.toFixed(2)}</Text>
              <Text style={[
                styles.priceUnit,
                isSmallDevice && styles.priceUnitSmall
              ]}>cada uno</Text>
            </View>
            
            <View style={[
              styles.actionButtons,
              isSmallDevice && styles.actionButtonsSmall
            ]}>
              <TouchableOpacity 
                style={[
                  styles.button, 
                  styles.addButton,
                  quantityInCart > 0 && styles.addButtonActive,
                  isSmallDevice && styles.buttonSmall
                ]} 
                onPress={handleAddToCart}
              >
                <Text style={[
                  styles.addButtonText,
                  isSmallDevice && styles.addButtonTextSmall
                ]}>
                  {quantityInCart > 0 ? `Agregar otro (${quantityInCart})` : 'Agregar al carrito'}
                </Text>
                <Text style={[
                  styles.addButtonIcon,
                  isSmallDevice && styles.addButtonIconSmall
                ]}>+</Text>
              </TouchableOpacity>
              
              <TouchableOpacity 
                style={[
                  styles.button, 
                  styles.buyButton,
                  isSmallDevice && styles.buttonSmall
                ]} 
                onPress={handleBuyNow}
              >
                <Text style={[
                  styles.buyButtonText,
                  isSmallDevice && styles.buyButtonTextSmall
                ]}>Comprar ahora</Text>
                <Text style={[
                  styles.buyButtonIcon,
                  isSmallDevice && styles.buyButtonIconSmall
                ]}>→</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Ingredientes */}
          <View style={[
            styles.section,
            isSmallDevice && styles.sectionSmall
          ]}>
            <Text style={[
              styles.sectionTitle,
              isSmallDevice && styles.sectionTitleSmall,
              isTablet && styles.sectionTitleTablet
            ]}>🍽️ Ingredientes</Text>
            <View style={styles.ingredientsList}>
              {donut.ingredients.map((ingredient, index) => (
                <View key={index} style={[
                  styles.ingredientItem,
                  isSmallDevice && styles.ingredientItemSmall
                ]}>
                  <Text style={[
                    styles.ingredientDot,
                    isSmallDevice && styles.ingredientDotSmall
                  ]}>•</Text>
                  <Text style={[
                    styles.ingredientText,
                    isSmallDevice && styles.ingredientTextSmall
                  ]}>{ingredient}</Text>
                </View>
              ))}
            </View>
          </View>

          {/* Información nutricional */}
          <View style={[
            styles.section,
            isSmallDevice && styles.sectionSmall
          ]}>
            <Text style={[
              styles.sectionTitle,
              isSmallDevice && styles.sectionTitleSmall,
              isTablet && styles.sectionTitleTablet
            ]}>📊 Información Nutricional</Text>
            <View style={[
              styles.nutritionGrid,
              isSmallDevice && styles.nutritionGridSmall
            ]}>
              <View style={[
                styles.nutritionItem,
                isSmallDevice && styles.nutritionItemSmall
              ]}>
                <Text style={[
                  styles.nutritionValue,
                  isSmallDevice && styles.nutritionValueSmall
                ]}>{donut.calories}</Text>
                <Text style={[
                  styles.nutritionLabel,
                  isSmallDevice && styles.nutritionLabelSmall
                ]}>Calorías</Text>
              </View>
              <View style={[
                styles.nutritionItem,
                isSmallDevice && styles.nutritionItemSmall
              ]}>
                <Text style={[
                  styles.nutritionValue,
                  isSmallDevice && styles.nutritionValueSmall
                ]}>8g</Text>
                <Text style={[
                  styles.nutritionLabel,
                  isSmallDevice && styles.nutritionLabelSmall
                ]}>Grasa</Text>
              </View>
              <View style={[
                styles.nutritionItem,
                isSmallDevice && styles.nutritionItemSmall
              ]}>
                <Text style={[
                  styles.nutritionValue,
                  isSmallDevice && styles.nutritionValueSmall
                ]}>35g</Text>
                <Text style={[
                  styles.nutritionLabel,
                  isSmallDevice && styles.nutritionLabelSmall
                ]}>Carbos</Text>
              </View>
              <View style={[
                styles.nutritionItem,
                isSmallDevice && styles.nutritionItemSmall
              ]}>
                <Text style={[
                  styles.nutritionValue,
                  isSmallDevice && styles.nutritionValueSmall
                ]}>3g</Text>
                <Text style={[
                  styles.nutritionLabel,
                  isSmallDevice && styles.nutritionLabelSmall
                ]}>Proteína</Text>
              </View>
            </View>
          </View>

          {/* Detalles adicionales */}
          <View style={[
            styles.section,
            isSmallDevice && styles.sectionSmall
          ]}>
            <Text style={[
              styles.sectionTitle,
              isSmallDevice && styles.sectionTitleSmall,
              isTablet && styles.sectionTitleTablet
            ]}>📋 Detalles del Producto</Text>
            <View style={[
              styles.detailsList,
              isSmallDevice && styles.detailsListSmall
            ]}>
              <View style={[
                styles.detailItem,
                isSmallDevice && styles.detailItemSmall
              ]}>
                <Text style={[
                  styles.detailLabel,
                  isSmallDevice && styles.detailLabelSmall
                ]}>Categoría:</Text>
                <Text style={[
                  styles.detailValue,
                  isSmallDevice && styles.detailValueSmall
                ]}>{donut.category}</Text>
              </View>
              <View style={[
                styles.detailItem,
                isSmallDevice && styles.detailItemSmall
              ]}>
                <Text style={[
                  styles.detailLabel,
                  isSmallDevice && styles.detailLabelSmall
                ]}>Calificación:</Text>
                <Text style={[
                  styles.detailValue,
                  isSmallDevice && styles.detailValueSmall
                ]}>{donut.rating}/5.0 ⭐</Text>
              </View>
              <View style={[
                styles.detailItem,
                isSmallDevice && styles.detailItemSmall
              ]}>
                <Text style={[
                  styles.detailLabel,
                  isSmallDevice && styles.detailLabelSmall
                ]}>ID del producto:</Text>
                <Text style={[
                  styles.detailValue,
                  isSmallDevice && styles.detailValueSmall
                ]}>{donut.id}</Text>
              </View>
              <View style={[
                styles.detailItem,
                isSmallDevice && styles.detailItemSmall
              ]}>
                <Text style={[
                  styles.detailLabel,
                  isSmallDevice && styles.detailLabelSmall
                ]}>Tiempo de preparación:</Text>
                <Text style={[
                  styles.detailValue,
                  isSmallDevice && styles.detailValueSmall
                ]}>15-20 min</Text>
              </View>
            </View>
          </View>

          {/* Recomendación de acompañamiento */}
          <View style={[
            styles.recommendationSection,
            isSmallDevice && styles.recommendationSectionSmall
          ]}>
            <Text style={[
              styles.recommendationTitle,
              isSmallDevice && styles.recommendationTitleSmall
            ]}>💡 Perfecta para acompañar</Text>
            <Text style={[
              styles.recommendationText,
              isSmallDevice && styles.recommendationTextSmall
            ]}>
              Disfruta esta {donut.name.toLowerCase()} con un café recién hecho 
              o un vaso de leche fría para una experiencia completa.
            </Text>
          </View>
        </View>
      </ScrollView>
    </View>
  );
});

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
  },
  header: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(255,255,255,0.95)',
    zIndex: 100,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0,0,0,0.1)',
  },
  safeAreaHeader: {
    paddingTop: STATUS_BAR_HEIGHT,
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  backButtonHeader: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(0,0,0,0.1)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  backButtonHeaderSmall: {
    width: 36,
    height: 36,
    borderRadius: 18,
  },
  backButtonHeaderText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
  },
  headerTitle: {
    flex: 1,
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    textAlign: 'center',
    marginHorizontal: 12,
  },
  headerTitleSmall: {
    fontSize: 16,
  },
  shareButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(0,0,0,0.1)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  shareButtonSmall: {
    width: 36,
    height: 36,
    borderRadius: 18,
  },
  shareButtonText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  imageContainer: {
    width: screenWidth,
    backgroundColor: 'white',
    overflow: 'hidden',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  loadingImage: {
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
  },
  imageOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.1)',
  },
  categoryBadge: {
    position: 'absolute',
    top: 20,
    left: 20,
    backgroundColor: 'rgba(255,255,255,0.95)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
  },
  categoryBadgeSmall: {
    top: 15,
    left: 15,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 10,
  },
  categoryText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#E91E63',
    letterSpacing: 0.5,
  },
  categoryTextSmall: {
    fontSize: 10,
  },
  content: {
    backgroundColor: 'white',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    marginTop: -24,
    paddingBottom: 40,
  },
  contentSmall: {
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    marginTop: -20,
    paddingBottom: 30,
  },
  mainInfo: {
    padding: 24,
    paddingBottom: 16,
  },
  mainInfoSmall: {
    padding: 20,
    paddingBottom: 12,
  },
  name: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#1a1a1a',
    marginBottom: 12,
    lineHeight: 32,
  },
  nameSmall: {
    fontSize: 24,
    lineHeight: 28,
    marginBottom: 8,
  },
  nameTablet: {
    fontSize: 32,
    lineHeight: 36,
  },
  description: {
    fontSize: 16,
    color: '#666',
    lineHeight: 22,
    marginBottom: 20,
  },
  descriptionSmall: {
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 16,
  },
  metaContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 12,
  },
  metaContainerSmall: {
    gap: 8,
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF9C4',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  ratingIcon: {
    fontSize: 14,
    marginRight: 4,
  },
  ratingText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#FF8F00',
  },
  ratingTextSmall: {
    fontSize: 12,
  },
  caloriesContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFEBEE',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  caloriesIcon: {
    fontSize: 14,
    marginRight: 4,
  },
  caloriesText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#E91E63',
  },
  caloriesTextSmall: {
    fontSize: 12,
  },
  inCartIndicator: {
    backgroundColor: '#E8F5E8',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  inCartText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#4CAF50',
  },
  inCartTextSmall: {
    fontSize: 12,
  },
  priceSection: {
    padding: 24,
    paddingTop: 0,
  },
  priceSectionSmall: {
    padding: 20,
    paddingTop: 0,
  },
  priceContainer: {
    marginBottom: 24,
  },
  price: {
    fontSize: 36,
    fontWeight: 'bold',
    color: '#E91E63',
    marginBottom: 4,
  },
  priceSmall: {
    fontSize: 32,
  },
  priceTablet: {
    fontSize: 40,
  },
  priceUnit: {
    fontSize: 16,
    color: '#666',
    fontWeight: '500',
  },
  priceUnitSmall: {
    fontSize: 14,
  },
  actionButtons: {
    gap: 12,
  },
  actionButtonsSmall: {
    gap: 10,
  },
  button: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 18,
    paddingHorizontal: 24,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  buttonSmall: {
    paddingVertical: 16,
    paddingHorizontal: 20,
    borderRadius: 14,
  },
  addButton: {
    backgroundColor: '#E91E63',
  },
  addButtonActive: {
    backgroundColor: '#C2185B',
  },
  addButtonText: {
    color: 'white',
    fontSize: 18,
    fontWeight: '600',
    flex: 1,
  },
  addButtonTextSmall: {
    fontSize: 16,
  },
  addButtonIcon: {
    color: 'white',
    fontSize: 20,
    fontWeight: 'bold',
  },
  addButtonIconSmall: {
    fontSize: 18,
  },
  buyButton: {
    backgroundColor: '#4CAF50',
  },
  buyButtonText: {
    color: 'white',
    fontSize: 18,
    fontWeight: '600',
    flex: 1,
  },
  buyButtonTextSmall: {
    fontSize: 16,
  },
  buyButtonIcon: {
    color: 'white',
    fontSize: 20,
    fontWeight: 'bold',
  },
  buyButtonIconSmall: {
    fontSize: 18,
  },
  section: {
    padding: 24,
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
  },
  sectionSmall: {
    padding: 20,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1a1a1a',
    marginBottom: 16,
  },
  sectionTitleSmall: {
    fontSize: 18,
    marginBottom: 12,
  },
  sectionTitleTablet: {
    fontSize: 24,
  },
  ingredientsList: {
    gap: 8,
  },
  ingredientItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  ingredientItemSmall: {
    // Ajustes específicos
  },
  ingredientDot: {
    fontSize: 16,
    color: '#E91E63',
    marginRight: 12,
    fontWeight: 'bold',
  },
  ingredientDotSmall: {
    fontSize: 14,
    marginRight: 10,
  },
  ingredientText: {
    fontSize: 16,
    color: '#666',
    flex: 1,
  },
  ingredientTextSmall: {
    fontSize: 14,
  },
  nutritionGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  nutritionGridSmall: {
  },
  nutritionItem: {
    alignItems: 'center',
    backgroundColor: '#f8f9fa',
    padding: 16,
    borderRadius: 12,
    flex: 1,
    marginHorizontal: 4,
  },
  nutritionItemSmall: {
    padding: 12,
    borderRadius: 10,
    marginHorizontal: 2,
  },
  nutritionValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#E91E63',
    marginBottom: 4,
  },
  nutritionValueSmall: {
    fontSize: 16,
  },
  nutritionLabel: {
    fontSize: 12,
    color: '#666',
    fontWeight: '500',
  },
  nutritionLabelSmall: {
    fontSize: 10,
  },
  detailsList: {
    gap: 12,
  },
  detailsListSmall: {
    gap: 10,
  },
  detailItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
  },
  detailItemSmall: {
    paddingVertical: 6,
  },
  detailLabel: {
    fontSize: 16,
    color: '#666',
    fontWeight: '500',
  },
  detailLabelSmall: {
    fontSize: 14,
  },
  detailValue: {
    fontSize: 16,
    color: '#1a1a1a',
    fontWeight: '600',
  },
  detailValueSmall: {
    fontSize: 14,
  },
  recommendationSection: {
    padding: 24,
    backgroundColor: '#E3F2FD',
    margin: 24,
    borderRadius: 16,
    borderLeftWidth: 4,
    borderLeftColor: '#2196F3',
  },
  recommendationSectionSmall: {
    padding: 20,
    margin: 20,
    borderRadius: 14,
  },
  recommendationTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1976D2',
    marginBottom: 8,
  },
  recommendationTitleSmall: {
    fontSize: 16,
    marginBottom: 6,
  },
  recommendationText: {
    fontSize: 14,
    color: '#1976D2',
    lineHeight: 20,
  },
  recommendationTextSmall: {
    fontSize: 13,
    lineHeight: 18,
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
    backgroundColor: '#f8f9fa',
  },
  errorEmoji: {
    fontSize: 64,
    marginBottom: 24,
  },
  errorTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    textAlign: 'center',
    marginBottom: 12,
  },
  errorSubtitle: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 32,
  },
  retryButton: {
    backgroundColor: '#E91E63',
    paddingHorizontal: 32,
    paddingVertical: 16,
    borderRadius: 12,
    marginBottom: 12,
    shadowColor: '#E91E63',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  retryButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  backButton: {
    paddingHorizontal: 32,
    paddingVertical: 12,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: '#E91E63',
  },
  backButtonText: {
    color: '#E91E63',
    fontSize: 16,
    fontWeight: 'bold',
  },
});

export default DonutDetailScreen;
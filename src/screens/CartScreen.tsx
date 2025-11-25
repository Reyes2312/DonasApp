import React, { useMemo, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  Dimensions,
  Alert,
  Animated,
  RefreshControl
} from 'react-native';
import { useCart } from '../contexts/CartContext';
import { CartItem, Donut } from '../types';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../../App';

const { width: screenWidth, height: screenHeight } = Dimensions.get('window');
const isTablet = screenWidth >= 768;
const isSmallDevice = screenHeight < 700;

type NavigationProp = StackNavigationProp<RootStackParamList, 'Cart'>;

const CartScreen: React.FC = React.memo(() => {
  const navigation = useNavigation<NavigationProp>();
  const { state, removeFromCart, addToCart, removeAllItems, clearCart, isEmpty } = useCart();
  const [refreshing, setRefreshing] = React.useState(false);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 1000);
  }, []);

  const renderItem = useCallback(({ item, index }: { item: CartItem; index: number }) => (
    <CartItemCard 
      item={item} 
      index={index}
      onIncrease={() => addToCart(item.donut)}
      onDecrease={() => removeFromCart(item.donut.id)}
      onRemove={() => removeAllItems(item.donut.id)}
    />
  ), [addToCart, removeFromCart, removeAllItems]);

  const keyExtractor = useCallback((item: CartItem) => item.donut.id, []);

  const memoizedItems = useMemo(() => state.items, [state.items]);

  const handleCheckout = useCallback(() => {
    Alert.alert(
      '🎉 ¡Pedido Confirmado!',
      `Tu pedido de $${state.total.toFixed(2)} ha sido procesado. ¡Gracias!`,
      [
        { 
          text: 'Seguir comprando', 
          onPress: () => navigation.navigate('Home'),
          style: 'cancel'
        },
        { 
          text: 'Ver más donas', 
          onPress: () => {
            clearCart();
            navigation.navigate('Home');
          }
        }
      ]
    );
  }, [state.total, clearCart, navigation]);

  const EmptyCart = useCallback(() => (
    <View style={[
      styles.emptyContainer,
      isSmallDevice && styles.emptyContainerSmall
    ]}>
      <Text style={styles.emptyEmoji}>🛒</Text>
      <Text style={[
        styles.emptyTitle,
        isSmallDevice && styles.emptyTitleSmall
      ]}>Tu carrito está vacío</Text>
      <Text style={[
        styles.emptySubtitle,
        isSmallDevice && styles.emptySubtitleSmall
      ]}>
        Descubre nuestras deliciosas donas y llena tu carrito de felicidad
      </Text>
      <TouchableOpacity 
        style={[
          styles.shopButton,
          isSmallDevice && styles.shopButtonSmall
        ]}
        onPress={() => navigation.navigate('Home')}
      >
        <Text style={[
          styles.shopButtonText,
          isSmallDevice && styles.shopButtonTextSmall
        ]}>Explorar Donas</Text>
      </TouchableOpacity>
    </View>
  ), [navigation]);

  if (isEmpty) {
    return (
      <SafeAreaView style={styles.container}>
        <EmptyCart />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={[
        styles.header,
        isSmallDevice && styles.headerSmall
      ]}>
        <View style={styles.headerContent}>
          <Text style={[
            styles.title,
            isSmallDevice && styles.titleSmall,
            isTablet && styles.titleTablet
          ]}>🛒 Mi Carrito</Text>
          <Text style={[
            styles.subtitle,
            isSmallDevice && styles.subtitleSmall
          ]}>
            {state.itemCount} producto{state.itemCount !== 1 ? 's' : ''} en tu pedido
          </Text>
        </View>
        
        {!isEmpty && (
          <TouchableOpacity 
            style={[
              styles.clearButton,
              isSmallDevice && styles.clearButtonSmall
            ]}
            onPress={() => {
              Alert.alert(
                'Vaciar carrito',
                '¿Estás seguro de que quieres vaciar todo el carrito?',
                [
                  { text: 'Cancelar', style: 'cancel' },
                  { text: 'Vaciar', onPress: clearCart, style: 'destructive' }
                ]
              );
            }}
          >
            <Text style={[
              styles.clearButtonText,
              isSmallDevice && styles.clearButtonTextSmall
            ]}>Vaciar</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Lista de productos */}
      <FlatList
        data={memoizedItems}
        renderItem={renderItem}
        keyExtractor={keyExtractor}
        style={styles.list}
        contentContainerStyle={[
          styles.listContent,
          isSmallDevice && styles.listContentSmall
        ]}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={['#E91E63']}
            tintColor="#E91E63"
          />
        }
        ListFooterComponent={<View style={styles.footerSpacer} />}
      />

      {/* Resumen y checkout */}
      <View style={[
        styles.summaryContainer,
        isSmallDevice && styles.summaryContainerSmall
      ]}>
        <View style={styles.summaryRow}>
          <Text style={[
            styles.summaryLabel,
            isSmallDevice && styles.summaryLabelSmall
          ]}>Subtotal</Text>
          <Text style={[
            styles.summaryValue,
            isSmallDevice && styles.summaryValueSmall
          ]}>${state.total.toFixed(2)}</Text>
        </View>
        
        <View style={styles.summaryRow}>
          <Text style={[
            styles.summaryLabel,
            isSmallDevice && styles.summaryLabelSmall
          ]}>Envío</Text>
          <Text style={[
            styles.summaryValue,
            isSmallDevice && styles.summaryValueSmall
          ]}>Gratis</Text>
        </View>
        
        <View style={[styles.summaryRow, styles.totalRow]}>
          <Text style={[
            styles.totalLabel,
            isSmallDevice && styles.totalLabelSmall
          ]}>Total</Text>
          <Text style={[
            styles.totalValue,
            isSmallDevice && styles.totalValueSmall
          ]}>${state.total.toFixed(2)}</Text>
        </View>

        <TouchableOpacity 
          style={[
            styles.checkoutButton,
            isSmallDevice && styles.checkoutButtonSmall
          ]}
          onPress={handleCheckout}
        >
          <Text style={[
            styles.checkoutButtonText,
            isSmallDevice && styles.checkoutButtonTextSmall
          ]}>
            Finalizar Compra - ${state.total.toFixed(2)}
          </Text>
        </TouchableOpacity>

        <Text style={[
          styles.securityText,
          isSmallDevice && styles.securityTextSmall
        ]}>
          🔒 Pago 100% seguro • Entrega en 30-45 min
        </Text>
      </View>
    </SafeAreaView>
  );
});


const CartItemCard: React.FC<{
  item: CartItem;
  index: number;
  onIncrease: () => void;
  onDecrease: () => void;
  onRemove: () => void;
}> = React.memo(({ item, index, onIncrease, onDecrease, onRemove }) => {
  const scaleAnim = React.useRef(new Animated.Value(1)).current;
  const navigation = useNavigation<NavigationProp>();
  const isSmallDevice = screenHeight < 700;

  const handlePress = useCallback(() => {
    navigation.navigate('DonutDetail', { donut: item.donut });
  }, [navigation, item.donut]);

  const animatePress = useCallback((callback: () => void) => {
    Animated.sequence([
      Animated.timing(scaleAnim, {
        toValue: 0.95,
        duration: 100,
        useNativeDriver: true,
      }),
      Animated.timing(scaleAnim, {
        toValue: 1,
        duration: 100,
        useNativeDriver: true,
      })
    ]).start(callback);
  }, [scaleAnim]);

  const itemTotal = item.donut.price * item.quantity;

  return (
    <Animated.View 
      style={[
        styles.itemContainer,
        isSmallDevice && styles.itemContainerSmall,
        { transform: [{ scale: scaleAnim }] }
      ]}
    >
      <TouchableOpacity 
        style={[
          styles.itemContent,
          isSmallDevice && styles.itemContentSmall
        ]}
        onPress={handlePress}
        activeOpacity={0.7}
      >
        {/* Imagen del producto */}
        <View style={[
          styles.imageContainer,
          isSmallDevice && styles.imageContainerSmall
        ]}>
          <Animated.Image
            source={item.donut.image}
            style={[
              styles.itemImage,
              isSmallDevice && styles.itemImageSmall
            ]}
            resizeMode="cover"
          />
          <View style={[
            styles.quantityBadge,
            isSmallDevice && styles.quantityBadgeSmall
          ]}>
            <Text style={[
              styles.quantityBadgeText,
              isSmallDevice && styles.quantityBadgeTextSmall
            ]}>{item.quantity}</Text>
          </View>
        </View>

        {/* Información del producto */}
        <View style={[
          styles.itemInfo,
          isSmallDevice && styles.itemInfoSmall
        ]}>
          <Text style={[
            styles.itemName,
            isSmallDevice && styles.itemNameSmall
          ]} numberOfLines={2}>
            {item.donut.name}
          </Text>
          <Text style={[
            styles.itemDescription,
            isSmallDevice && styles.itemDescriptionSmall
          ]} numberOfLines={1}>
            {item.donut.category}
          </Text>
          <Text style={[
            styles.itemPrice,
            isSmallDevice && styles.itemPriceSmall
          ]}>
            ${item.donut.price.toFixed(2)} c/u
          </Text>
          
          {/* Controles de cantidad */}
          <View style={[
            styles.quantityControls,
            isSmallDevice && styles.quantityControlsSmall
          ]}>
            <TouchableOpacity 
              style={[
                styles.quantityButton,
                styles.quantityButtonMinus,
                isSmallDevice && styles.quantityButtonSmall
              ]}
              onPress={() => animatePress(onDecrease)}
            >
              <Text style={[
                styles.quantityButtonText,
                isSmallDevice && styles.quantityButtonTextSmall
              ]}>−</Text>
            </TouchableOpacity>
            
            <View style={[
              styles.quantityDisplay,
              isSmallDevice && styles.quantityDisplaySmall
            ]}>
              <Text style={[
                styles.quantityText,
                isSmallDevice && styles.quantityTextSmall
              ]}>{item.quantity}</Text>
            </View>
            
            <TouchableOpacity 
              style={[
                styles.quantityButton,
                styles.quantityButtonPlus,
                isSmallDevice && styles.quantityButtonSmall
              ]}
              onPress={() => animatePress(onIncrease)}
            >
              <Text style={[
                styles.quantityButtonText,
                isSmallDevice && styles.quantityButtonTextSmall
              ]}>+</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Total y botón eliminar */}
        <View style={[
          styles.itemActions,
          isSmallDevice && styles.itemActionsSmall
        ]}>
          <Text style={[
            styles.itemTotal,
            isSmallDevice && styles.itemTotalSmall
          ]}>
            ${itemTotal.toFixed(2)}
          </Text>
          
          <TouchableOpacity 
            style={[
              styles.removeButton,
              isSmallDevice && styles.removeButtonSmall
            ]}
            onPress={() => {
              Alert.alert(
                'Eliminar producto',
                `¿Quieres eliminar ${item.donut.name} del carrito?`,
                [
                  { text: 'Cancelar', style: 'cancel' },
                  { text: 'Eliminar', onPress: () => animatePress(onRemove), style: 'destructive' }
                ]
              );
            }}
          >
            <Text style={styles.removeButtonText}>🗑️</Text>
          </TouchableOpacity>
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
});

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: 'white',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
    marginTop: 20
  },
  headerSmall: {
    paddingVertical: 12,
  },
  headerContent: {
    flex: 1,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#1a1a1a',
    marginBottom: 4,
  },
  titleSmall: {
    fontSize: 24,
    marginBottom: 2,
  },
  titleTablet: {
    fontSize: 32,
  },
  subtitle: {
    fontSize: 14,
    color: '#666',
    fontWeight: '500',
  },
  subtitleSmall: {
    fontSize: 12,
  },
  clearButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: '#ffebee',
    borderRadius: 8,
  },
  clearButtonSmall: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
  },
  clearButtonText: {
    color: '#d32f2f',
    fontSize: 14,
    fontWeight: '600',
  },
  clearButtonTextSmall: {
    fontSize: 12,
  },
  list: {
    flex: 1,
  },
  listContent: {
    padding: 16,
    paddingBottom: 0,
  },
  listContentSmall: {
    padding: 12,
    paddingBottom: 0,
  },
  itemContainer: {
    backgroundColor: 'white',
    borderRadius: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 4,
    overflow: 'hidden',
  },
  itemContainerSmall: {
    borderRadius: 12,
    marginBottom: 8,
  },
  itemContent: {
    flexDirection: 'row',
    padding: 16,
  },
  itemContentSmall: {
    padding: 12,
  },
  imageContainer: {
    position: 'relative',
    marginRight: 12,
  },
  imageContainerSmall: {
    marginRight: 8,
  },
  itemImage: {
    width: 80,
    height: 80,
    borderRadius: 12,
  },
  itemImageSmall: {
    width: 60,
    height: 60,
    borderRadius: 8,
  },
  quantityBadge: {
    position: 'absolute',
    top: -6,
    right: -6,
    backgroundColor: '#E91E63',
    width: 24,
    height: 24,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'white',
  },
  quantityBadgeSmall: {
    width: 20,
    height: 20,
    borderRadius: 10,
    top: -4,
    right: -4,
  },
  quantityBadgeText: {
    color: 'white',
    fontSize: 12,
    fontWeight: 'bold',
  },
  quantityBadgeTextSmall: {
    fontSize: 10,
  },
  itemInfo: {
    flex: 1,
    justifyContent: 'space-between',
  },
  itemInfoSmall: {

  },
  itemName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1a1a1a',
    marginBottom: 4,
  },
  itemNameSmall: {
    fontSize: 14,
    marginBottom: 2,
  },
  itemDescription: {
    fontSize: 13,
    color: '#666',
    marginBottom: 8,
    textTransform: 'capitalize',
  },
  itemDescriptionSmall: {
    fontSize: 11,
    marginBottom: 6,
  },
  itemPrice: {
    fontSize: 14,
    color: '#E91E63',
    fontWeight: '600',
    marginBottom: 8,
  },
  itemPriceSmall: {
    fontSize: 12,
    marginBottom: 6,
  },
  quantityControls: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
    borderRadius: 12,
    alignSelf: 'flex-start',
  },
  quantityControlsSmall: {
    borderRadius: 8,
  },
  quantityButton: {
    width: 32,
    height: 32,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 8,
  },
  quantityButtonSmall: {
    width: 28,
    height: 28,
    borderRadius: 6,
  },
  quantityButtonMinus: {
    backgroundColor: '#ffcdd2',
  },
  quantityButtonPlus: {
    backgroundColor: '#c8e6c9',
  },
  quantityButtonText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  quantityButtonTextSmall: {
    fontSize: 16,
  },
  quantityDisplay: {
    paddingHorizontal: 12,
    minWidth: 40,
    alignItems: 'center',
  },
  quantityDisplaySmall: {
    paddingHorizontal: 8,
    minWidth: 32,
  },
  quantityText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  quantityTextSmall: {
    fontSize: 14,
  },
  itemActions: {
    justifyContent: 'space-between',
    alignItems: 'flex-end',
  },
  itemActionsSmall: {
    // Ajustes específicos
  },
  itemTotal: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1a1a1a',
    marginBottom: 8,
  },
  itemTotalSmall: {
    fontSize: 16,
    marginBottom: 6,
  },
  removeButton: {
    padding: 6,
    borderRadius: 8,
    backgroundColor: '#ffebee',
  },
  removeButtonSmall: {
    padding: 4,
    borderRadius: 6,
  },
  removeButtonText: {
    fontSize: 16,
  },
  summaryContainer: {
    backgroundColor: 'white',
    padding: 20,
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 8,
  },
  summaryContainerSmall: {
    padding: 16,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  summaryLabel: {
    fontSize: 16,
    color: '#666',
    fontWeight: '500',
  },
  summaryLabelSmall: {
    fontSize: 14,
  },
  summaryValue: {
    fontSize: 16,
    color: '#333',
    fontWeight: '600',
  },
  summaryValueSmall: {
    fontSize: 14,
  },
  totalRow: {
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
    paddingTop: 12,
    marginTop: 4,
  },
  totalLabel: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1a1a1a',
  },
  totalLabelSmall: {
    fontSize: 16,
  },
  totalValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#E91E63',
  },
  totalValueSmall: {
    fontSize: 18,
  },
  checkoutButton: {
    backgroundColor: '#E91E63',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 16,
    marginBottom: 12,
    shadowColor: '#E91E63',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  checkoutButtonSmall: {
    paddingVertical: 14,
    borderRadius: 10,
  },
  checkoutButtonText: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
  },
  checkoutButtonTextSmall: {
    fontSize: 16,
  },
  securityText: {
    fontSize: 12,
    color: '#666',
    textAlign: 'center',
    fontWeight: '500',
  },
  securityTextSmall: {
    fontSize: 10,
  },
  footerSpacer: {
    height: 20,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  emptyContainerSmall: {
    padding: 24,
  },
  emptyEmoji: {
    fontSize: 80,
    marginBottom: 24,
  },
  emptyTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    textAlign: 'center',
    marginBottom: 12,
  },
  emptyTitleSmall: {
    fontSize: 20,
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 32,
  },
  emptySubtitleSmall: {
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 24,
  },
  shopButton: {
    backgroundColor: '#E91E63',
    paddingHorizontal: 32,
    paddingVertical: 16,
    borderRadius: 12,
    shadowColor: '#E91E63',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  shopButtonSmall: {
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 10,
  },
  shopButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  shopButtonTextSmall: {
    fontSize: 14,
  },
});

export default CartScreen;
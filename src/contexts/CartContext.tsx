import React, { createContext, useReducer, useCallback, useMemo, useContext, useEffect } from 'react';
import { Donut, CartItem, CartState, CartAction } from '../types';
import { Alert } from 'react-native';


const CART_STORAGE_KEY = 'donasapp_cart';

const initialState: CartState = {
  items: [],
  total: 0,
  itemCount: 0
};

function cartReducer(state: CartState, action: CartAction): CartState {
  switch (action.type) {
    case 'ADD_ITEM':
      const existingItem = state.items.find(item => item.donut.id === action.payload.id);
      let newItems: CartItem[];
      
      if (existingItem) {
        newItems = state.items.map(item =>
          item.donut.id === action.payload.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      } else {
        newItems = [...state.items, { donut: action.payload, quantity: 1 }];
      }
      
      const newTotal = state.total + action.payload.price;
      const newItemCount = newItems.reduce((sum, item) => sum + item.quantity, 0);
      
      return {
        ...state,
        items: newItems,
        total: parseFloat(newTotal.toFixed(2)),
        itemCount: newItemCount
      };
      
    case 'REMOVE_ITEM':
      const itemToRemove = state.items.find(item => item.donut.id === action.payload);
      if (!itemToRemove) return state;
      
      let updatedItems: CartItem[];
      if (itemToRemove.quantity > 1) {
        updatedItems = state.items.map(item =>
          item.donut.id === action.payload
            ? { ...item, quantity: item.quantity - 1 }
            : item
        );
      } else {
        updatedItems = state.items.filter(item => item.donut.id !== action.payload);
      }
      
      const updatedTotal = state.total - itemToRemove.donut.price;
      const updatedItemCount = updatedItems.reduce((sum, item) => sum + item.quantity, 0);
      
      return {
        ...state,
        items: updatedItems,
        total: parseFloat(updatedTotal.toFixed(2)),
        itemCount: updatedItemCount
      };
      
    case 'REMOVE_ALL_ITEMS':
      const itemToRemoveAll = state.items.find(item => item.donut.id === action.payload);
      if (!itemToRemoveAll) return state;
      
      const filteredItems = state.items.filter(item => item.donut.id !== action.payload);
      const removedTotal = state.total - (itemToRemoveAll.donut.price * itemToRemoveAll.quantity);
      const removedItemCount = filteredItems.reduce((sum, item) => sum + item.quantity, 0);
      
      return {
        ...state,
        items: filteredItems,
        total: parseFloat(removedTotal.toFixed(2)),
        itemCount: removedItemCount
      };
      
    case 'CLEAR_CART':
      return {
        ...initialState
      };
      
    case 'RESTORE_CART':
      return {
        ...action.payload
      };
      
    default:
      return state;
  }
}

interface CartContextType {
  state: CartState;
  addToCart: (donut: Donut) => void;
  removeFromCart: (donutId: string) => void;
  removeAllItems: (donutId: string) => void;
  clearCart: () => void;
  getItemCount: () => number;
  getItemQuantity: (donutId: string) => number;
  isEmpty: boolean;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export const CartProvider: React.FC<{ children: React.ReactNode }> = React.memo(({ children }) => {
  const [state, dispatch] = useReducer(cartReducer, initialState);


  useEffect(() => {
    const loadCart = async () => {
      try {
        const savedCart = null; 
        if (savedCart) {
          dispatch({ type: 'RESTORE_CART', payload: JSON.parse(savedCart) });
        }
      } catch (error) {
        console.warn('Error loading cart:', error);
      }
    };
    
    loadCart();
  }, []);


  useEffect(() => {
    const saveCart = async () => {
      try {
      } catch (error) {
        console.warn('Error saving cart:', error);
      }
    };
    
    if (state.items.length > 0) {
      saveCart();
    }
  }, [state]);

  const addToCart = useCallback((donut: Donut) => {
    dispatch({ type: 'ADD_ITEM', payload: donut });
  }, []);

  const removeFromCart = useCallback((donutId: string) => {
    dispatch({ type: 'REMOVE_ITEM', payload: donutId });
  }, []);

  const removeAllItems = useCallback((donutId: string) => {
    Alert.alert(
      'Eliminar producto',
      '¿Estás seguro de que quieres eliminar todas las unidades de este producto?',
      [
        { text: 'Cancelar', style: 'cancel' },
        { 
          text: 'Eliminar', 
          style: 'destructive',
          onPress: () => dispatch({ type: 'REMOVE_ALL_ITEMS', payload: donutId })
        }
      ]
    );
  }, []);

  const clearCart = useCallback(() => {
    Alert.alert(
      'Vaciar carrito',
      '¿Estás seguro de que quieres vaciar todo el carrito?',
      [
        { text: 'Cancelar', style: 'cancel' },
        { 
          text: 'Vaciar', 
          style: 'destructive',
          onPress: () => dispatch({ type: 'CLEAR_CART' })
        }
      ]
    );
  }, []);

  const getItemCount = useCallback(() => {
    return state.itemCount;
  }, [state.itemCount]);

  const getItemQuantity = useCallback((donutId: string) => {
    const item = state.items.find(item => item.donut.id === donutId);
    return item ? item.quantity : 0;
  }, [state.items]);

  const isEmpty = useMemo(() => state.items.length === 0, [state.items]);

  const value = useMemo(() => ({
    state,
    addToCart,
    removeFromCart,
    removeAllItems,
    clearCart,
    getItemCount,
    getItemQuantity,
    isEmpty
  }), [state, addToCart, removeFromCart, removeAllItems, clearCart, getItemCount, getItemQuantity, isEmpty]);

  return (
    <CartContext.Provider value={value}>
      {children}
    </CartContext.Provider>
  );
});

export const useCart = () => {
  const context = useContext(CartContext);
  if (context === undefined) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};
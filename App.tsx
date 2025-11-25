import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { CartProvider } from './src/contexts/CartContext';
import HomeScreen from './src/screens/HomeScreen';
import CartScreen from './src/screens/CartScreen';
import DonutDetailScreen from './src/screens/DonutDetailScreen';
import { StatusBar } from 'expo-status-bar';
import { Donut } from './src/types';

export type RootStackParamList = {
  Home: undefined;
  Cart: undefined;
  DonutDetail: { donut: Donut };
};

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function App() {
  return (
    <CartProvider>
      <NavigationContainer>
        <StatusBar style="auto" />
        <Stack.Navigator 
          initialRouteName="Home"
          screenOptions={{
            headerStyle: {
              backgroundColor: '#E91E63',
            },
            headerTintColor: 'white',
            headerTitleStyle: {
              fontWeight: 'bold',
            },
          }}
        >
          <Stack.Screen 
            name="Home" 
            component={HomeScreen}
            options={{ 
              headerShown: false,
              title: '🍩 Donas Deliciosas'
            }}
          />
          <Stack.Screen 
            name="Cart" 
            component={CartScreen}
            options={{ 
              title: '🛒 Carrito',
              headerBackTitle: 'Atrás'
            }}
          />
          <Stack.Screen 
            name="DonutDetail" 
            component={DonutDetailScreen}
            options={{ 
              title: 'Detalle de Dona',
              headerBackTitle: 'Atrás'
            }}
          />
        </Stack.Navigator>
      </NavigationContainer>
    </CartProvider>
  );
}
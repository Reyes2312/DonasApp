export interface Donut {
  id: string;
  name: string;
  description: string;
  price: number;
  image: number;
  category: string;
  rating: number;
  calories: number;
  ingredients: string[];
}

export interface CartItem {
  donut: Donut;
  quantity: number;
}

export interface CartState {
  items: CartItem[];
  total: number;
  itemCount: number;
}

export type CartAction = 
  | { type: 'ADD_ITEM'; payload: Donut }
  | { type: 'REMOVE_ITEM'; payload: string }
  | { type: 'REMOVE_ALL_ITEMS'; payload: string }
  | { type: 'CLEAR_CART' }
  | { type: 'RESTORE_CART'; payload: CartState };
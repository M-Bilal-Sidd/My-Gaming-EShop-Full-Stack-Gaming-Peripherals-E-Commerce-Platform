import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, CartItem } from './types';

export interface FlyItem {
  id: string;
  imgUrl: string;
  startRect: DOMRect;
}

interface AppContextType {
  user: User | null;
  setUser: (user: User | null) => void;
  cart: CartItem[];
  addToCart: (product: any, quantity: number) => void;
  removeFromCart: (productId: number) => void;
  clearCart: () => void;
  cartTotal: number;
  flyItems: FlyItem[];
  triggerFlyToCart: (imgUrl: string, startRect: DOMRect) => void;
  removeFlyItem: (id: string) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('esports-user');
    return saved ? JSON.parse(saved) : null;
  });

  const [cart, setCart] = useState<CartItem[]>(() => {
    const saved = localStorage.getItem('esports-cart');
    return saved ? JSON.parse(saved) : [];
  });

  const [flyItems, setFlyItems] = useState<FlyItem[]>([]);

  const triggerFlyToCart = (imgUrl: string, startRect: DOMRect) => {
    const id = Math.random().toString();
    setFlyItems(prev => [...prev, { id, imgUrl, startRect }]);
  };

  const removeFlyItem = (id: string) => {
    setFlyItems(prev => prev.filter(item => item.id !== id));
  };

  useEffect(() => {
    if (user) {
      localStorage.setItem('esports-user', JSON.stringify(user));
    } else {
      localStorage.removeItem('esports-user');
    }
  }, [user]);

  useEffect(() => {
    localStorage.setItem('esports-cart', JSON.stringify(cart));
  }, [cart]);

  const addToCart = (product: any, quantity: number) => {
    setCart(prev => {
      const existing = prev.find(item => item.id === product.id);
      if (existing) {
        return prev.map(item => 
          item.id === product.id 
            ? { ...item, quantity: item.quantity + quantity } 
            : item
        );
      }
      return [...prev, { ...product, quantity }];
    });
  };

  const removeFromCart = (productId: number) => {
    setCart(prev => prev.filter(item => item.id !== productId));
  };

  const clearCart = () => setCart([]);

  const cartTotal = cart.reduce((total, item) => total + (item.price * item.quantity), 0);

  return (
    <AppContext.Provider value={{ user, setUser, cart, addToCart, removeFromCart, clearCart, cartTotal, flyItems, triggerFlyToCart, removeFlyItem }}>
      {children}
    </AppContext.Provider>
  );
}

export function useAppContext() {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useAppContext must be used within an AppProvider');
  }
  return context;
}

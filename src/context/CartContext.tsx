import React, { createContext, useContext, useState, useEffect } from 'react';
import HomeService from '../services/HomeService';
import { useAuth } from './AuthContext';

type CartContextType = {
  cartCount: number;
  getCount: () => void;
  addToCart: () => void;
  clearCartCount: () => void;
};

const CartContext = createContext<CartContextType>({
  cartCount: 0,
  getCount: () => {},
  addToCart: () => {},
  clearCartCount: () => {},
});

export const useCart = () => useContext(CartContext);

export const CartProvider = ({ children }: { children: React.ReactNode }) => {
  const [cartCount, setCartCount] = useState(0);
  const { uid } = useAuth();

  const getCount = async () => {
    if (!uid) return;
    try {
      const payload = { uid };
      const result = await HomeService.getCartCount(payload);
      if (Array.isArray(result)) {
        const count = result.filter((item: { quantity: number }) => item.quantity > 0).length;
        setCartCount(count);
      } else {
        setCartCount(0);
      }
    } catch (error) {
      console.error('Error fetching cart count:', error);
    }
  };

  const addToCart = () => {
    setCartCount(prev => prev + 1);
  };

  const clearCartCount = () => {
    setCartCount(0);
  };

  useEffect(() => {
    if (uid) {
      getCount();
    } else {
      setCartCount(0);
    }
  }, [uid]);

  return (
    <CartContext.Provider value={{ cartCount, getCount, addToCart, clearCartCount }}>
      {children}
    </CartContext.Provider>
  );
};


import React, { createContext, useContext, useState, useEffect } from 'react';
import HomeService from '../services/HomeService';
import { useAuth } from './AuthContext';

type CartContextType = {
  cartCount: number;
  getCount: () => void;
  addToCart: (item: any) => Promise<void>;
  clearCartCount: () => void;
};

const CartContext = createContext<CartContextType>({
  cartCount: 0,
  getCount: () => {},
  addToCart: async () => {},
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

  const addToCart = async (item: any) => {
    if (!uid) return;
    try {
      // Common payload structure for upsertCartItem
      const payload = {
        uid,
        product_code: item.product_code || item.voucher_ref || item.code,
        quantity: 1, // Defaulting to 1 for now
      };
      await HomeService.insertCart(payload);
      // Refresh count from server to stay in sync
      await getCount();
    } catch (error) {
      console.error('Error adding to cart:', error);
    }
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




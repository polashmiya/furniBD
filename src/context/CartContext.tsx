import React, { createContext, useContext, useState, ReactNode, useCallback, useEffect } from 'react';
import type { CartItem } from '@/types';
import { storage } from '@/services/storage';
import { useAuth } from './AuthContext';

interface CartContextType {
  items: CartItem[];
  addItem: (productId: string, qty?: number) => void;
  removeItem: (productId: string) => void;
  updateQty: (productId: string, qty: number) => void;
  clearCart: () => void;
  itemCount: number;
}

const CartContext = createContext<CartContextType | null>(null);

const cartKey = (userId?: string) => `furnibd-cart-${userId || 'guest'}`;

export const CartProvider = ({ children }: { children: ReactNode }) => {
  const { user } = useAuth();
  const [items, setItems] = useState<CartItem[]>([]);

  useEffect(() => {
    setItems(storage.get<CartItem[]>(cartKey(user?.id), []));
  }, [user?.id]);

  const save = useCallback((newItems: CartItem[]) => {
    setItems(newItems);
    storage.set(cartKey(user?.id), newItems);
  }, [user?.id]);

  const addItem = useCallback((productId: string, qty = 1) => {
    setItems(prev => {
      const existing = prev.find(i => i.productId === productId);
      const next = existing
        ? prev.map(i => i.productId === productId ? { ...i, quantity: i.quantity + qty } : i)
        : [...prev, { productId, quantity: qty }];
      storage.set(cartKey(user?.id), next);
      return next;
    });
  }, [user?.id]);

  const removeItem = useCallback((productId: string) => {
    setItems(prev => {
      const next = prev.filter(i => i.productId !== productId);
      storage.set(cartKey(user?.id), next);
      return next;
    });
  }, [user?.id]);

  const updateQty = useCallback((productId: string, qty: number) => {
    if (qty < 1) return removeItem(productId);
    setItems(prev => {
      const next = prev.map(i => i.productId === productId ? { ...i, quantity: qty } : i);
      storage.set(cartKey(user?.id), next);
      return next;
    });
  }, [user?.id, removeItem]);

  const clearCart = useCallback(() => save([]), [save]);

  const itemCount = items.reduce((sum, i) => sum + i.quantity, 0);

  return (
    <CartContext.Provider value={{ items, addItem, removeItem, updateQty, clearCart, itemCount }}>
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
};

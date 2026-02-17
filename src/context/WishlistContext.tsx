import React, { createContext, useContext, useState, ReactNode, useCallback, useEffect } from 'react';
import { storage } from '@/services/storage';
import { useAuth } from './AuthContext';

interface WishlistContextType {
  items: string[];
  toggle: (productId: string) => void;
  has: (productId: string) => boolean;
}

const WishlistContext = createContext<WishlistContextType | null>(null);

const key = (userId?: string) => `furnibd-wishlist-${userId || 'guest'}`;

export const WishlistProvider = ({ children }: { children: ReactNode }) => {
  const { user } = useAuth();
  const [items, setItems] = useState<string[]>([]);

  useEffect(() => {
    setItems(storage.get<string[]>(key(user?.id), []));
  }, [user?.id]);

  const toggle = useCallback((productId: string) => {
    setItems(prev => {
      const next = prev.includes(productId) ? prev.filter(id => id !== productId) : [...prev, productId];
      storage.set(key(user?.id), next);
      return next;
    });
  }, [user?.id]);

  const has = useCallback((productId: string) => items.includes(productId), [items]);

  return (
    <WishlistContext.Provider value={{ items, toggle, has }}>
      {children}
    </WishlistContext.Provider>
  );
};

export const useWishlist = () => {
  const ctx = useContext(WishlistContext);
  if (!ctx) throw new Error('useWishlist must be used within WishlistProvider');
  return ctx;
};

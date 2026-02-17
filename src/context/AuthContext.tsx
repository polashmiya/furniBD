import React, { createContext, useContext, useState, ReactNode, useCallback } from 'react';
import type { User } from '@/types';
import { storage } from '@/services/storage';

interface AuthContextType {
  user: User | null;
  login: (email: string, password: string) => string | null;
  register: (name: string, email: string, password: string) => string | null;
  logout: () => void;
  isAdmin: boolean;
  toggleAdmin: () => void;
}

const AuthContext = createContext<AuthContextType | null>(null);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(() => storage.get<User | null>('furnibd-user', null));
  const [isAdmin, setIsAdmin] = useState(() => storage.get('furnibd-admin', false));

  const login = useCallback((email: string, password: string): string | null => {
    const users = storage.get<User[]>('furnibd-users', []);
    const found = users.find(u => u.email === email && u.password === password);
    if (!found) return 'invalid_credentials';
    setUser(found);
    storage.set('furnibd-user', found);
    return null;
  }, []);

  const register = useCallback((name: string, email: string, password: string): string | null => {
    const users = storage.get<User[]>('furnibd-users', []);
    if (users.some(u => u.email === email)) return 'email_exists';
    const newUser: User = { id: crypto.randomUUID(), name, email, password };
    users.push(newUser);
    storage.set('furnibd-users', users);
    setUser(newUser);
    storage.set('furnibd-user', newUser);
    return null;
  }, []);

  const logout = useCallback(() => {
    setUser(null);
    storage.remove('furnibd-user');
  }, []);

  const toggleAdmin = useCallback(() => {
    setIsAdmin(prev => {
      storage.set('furnibd-admin', !prev);
      return !prev;
    });
  }, []);

  return (
    <AuthContext.Provider value={{ user, login, register, logout, isAdmin, toggleAdmin }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};

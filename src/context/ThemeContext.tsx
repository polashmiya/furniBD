import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import type { ThemeMode, ThemeColor, ThemeColorConfig } from '@/types';
import { storage } from '@/services/storage';

export const themeColors: Record<ThemeColor, ThemeColorConfig> = {
  green: { h: 152, s: '44%', l: '34%', label_en: 'Forest Green', label_bn: 'বন সবুজ' },
  brown: { h: 25, s: '40%', l: '35%', label_en: 'Warm Brown', label_bn: 'উষ্ণ বাদামী' },
  blue: { h: 210, s: '50%', l: '40%', label_en: 'Ocean Blue', label_bn: 'সাগর নীল' },
  teal: { h: 175, s: '50%', l: '32%', label_en: 'Teal', label_bn: 'টিল' },
};

interface ThemeContextType {
  mode: ThemeMode;
  setMode: (m: ThemeMode) => void;
  color: ThemeColor;
  setColor: (c: ThemeColor) => void;
  isDark: boolean;
}

const ThemeContext = createContext<ThemeContextType | null>(null);

export const ThemeProvider = ({ children }: { children: ReactNode }) => {
  const [mode, setModeState] = useState<ThemeMode>(() => storage.get('furnibd-theme', 'system') as ThemeMode);
  const [color, setColorState] = useState<ThemeColor>(() => storage.get('furnibd-color', 'green') as ThemeColor);
  const [isDark, setIsDark] = useState(false);

  const setMode = (m: ThemeMode) => {
    setModeState(m);
    storage.set('furnibd-theme', m);
  };

  const setColor = (c: ThemeColor) => {
    setColorState(c);
    storage.set('furnibd-color', c);
  };

  useEffect(() => {
    const root = document.documentElement;
    const systemDark = window.matchMedia('(prefers-color-scheme: dark)');

    const apply = () => {
      const dark = mode === 'dark' || (mode === 'system' && systemDark.matches);
      setIsDark(dark);
      root.classList.toggle('dark', dark);
    };

    apply();
    systemDark.addEventListener('change', apply);
    return () => systemDark.removeEventListener('change', apply);
  }, [mode]);

  useEffect(() => {
    const root = document.documentElement;
    const c = themeColors[color];
    root.style.setProperty('--primary-h', String(c.h));
    root.style.setProperty('--primary-s', c.s);
    root.style.setProperty('--primary-l', c.l);
  }, [color]);

  return (
    <ThemeContext.Provider value={{ mode, setMode, color, setColor, isDark }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used within ThemeProvider');
  return ctx;
};

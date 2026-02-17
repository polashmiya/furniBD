import React, { createContext, useContext, useState, useCallback, ReactNode } from 'react';
import type { Language } from '@/types';
import en from '@/i18n/en.json';
import bn from '@/i18n/bn.json';
import { storage } from '@/services/storage';

const translations = { en, bn } as const;

type NestedKeyOf<T> = T extends object
  ? { [K in keyof T]: K extends string ? (T[K] extends object ? `${K}.${NestedKeyOf<T[K]>}` : `${K}`) : never }[keyof T]
  : never;

type TranslationKey = NestedKeyOf<typeof en>;

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
}

const LanguageContext = createContext<LanguageContextType | null>(null);

export const LanguageProvider = ({ children }: { children: ReactNode }) => {
  const [language, setLang] = useState<Language>(() => storage.get('furnibd-lang', 'en') as Language);

  const setLanguage = useCallback((lang: Language) => {
    setLang(lang);
    storage.set('furnibd-lang', lang);
  }, []);

  const t = useCallback((key: string): string => {
    const keys = key.split('.');
    let result: any = translations[language];
    for (const k of keys) {
      result = result?.[k];
    }
    return typeof result === 'string' ? result : key;
  }, [language]);

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error('useLanguage must be used within LanguageProvider');
  return ctx;
};

import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ShoppingCart, Heart, Menu, X, Sun, Moon, Monitor, Globe, User, Shield } from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';
import { useTheme, themeColors } from '@/context/ThemeContext';
import { useAuth } from '@/context/AuthContext';
import { useCart } from '@/context/CartContext';
import type { ThemeColor } from '@/types';
import { motion, AnimatePresence } from 'framer-motion';

const Navbar = () => {
  const { t, language, setLanguage } = useLanguage();
  const { mode, setMode, color, setColor, isDark } = useTheme();
  const { user, logout, isAdmin, toggleAdmin } = useAuth();
  const { itemCount } = useCart();
  const [menuOpen, setMenuOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const location = useLocation();

  const navLinks = [
    { to: '/', label: t('nav.home') },
    { to: '/shop', label: t('nav.shop') },
    { to: '/wishlist', label: t('nav.wishlist') },
    { to: '/orders', label: t('nav.orders') },
  ];

  const themeIcons = { light: Sun, dark: Moon, system: Monitor };

  return (
    <header className="sticky top-0 z-50 bg-background/80 nav-blur border-b border-border">
      <div className="container flex h-16 items-center justify-between">
        {/* Logo */}
        <Link to="/" className="font-display text-xl font-bold tracking-tight text-primary">
          {t('brand')}
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-6">
          {navLinks.map(link => (
            <Link
              key={link.to}
              to={link.to}
              className={`text-sm font-medium transition-colors hover:text-primary ${
                location.pathname === link.to ? 'text-primary' : 'text-muted-foreground'
              }`}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-2">
          {/* Settings */}
          <div className="relative">
            <button
              onClick={() => setSettingsOpen(!settingsOpen)}
              className="p-2 rounded-md text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors"
              aria-label="Settings"
            >
              {isDark ? <Moon size={18} /> : <Sun size={18} />}
            </button>
            <AnimatePresence>
              {settingsOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 8, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 8, scale: 0.95 }}
                  className="absolute right-0 top-full mt-2 w-64 rounded-lg bg-card border border-border card-shadow p-4 space-y-4"
                >
                  {/* Theme Mode */}
                  <div>
                    <p className="text-xs font-medium text-muted-foreground mb-2 uppercase tracking-wider">
                      {language === 'en' ? 'Theme' : 'থিম'}
                    </p>
                    <div className="flex gap-1">
                      {(['light', 'dark', 'system'] as const).map(m => {
                        const Icon = themeIcons[m];
                        return (
                          <button
                            key={m}
                            onClick={() => setMode(m)}
                            className={`flex-1 flex items-center justify-center gap-1.5 py-1.5 rounded-md text-xs font-medium transition-colors ${
                              mode === m ? 'bg-primary text-primary-foreground' : 'bg-secondary text-secondary-foreground hover:bg-muted'
                            }`}
                          >
                            <Icon size={14} />
                            {t(`theme.${m}`)}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Theme Color */}
                  <div>
                    <p className="text-xs font-medium text-muted-foreground mb-2 uppercase tracking-wider">
                      {t('theme.color')}
                    </p>
                    <div className="flex gap-2">
                      {(Object.keys(themeColors) as ThemeColor[]).map(c => (
                        <button
                          key={c}
                          onClick={() => setColor(c)}
                          className={`w-8 h-8 rounded-full border-2 transition-all ${
                            color === c ? 'border-foreground scale-110' : 'border-transparent'
                          }`}
                          style={{
                            backgroundColor: `hsl(${themeColors[c].h}, ${themeColors[c].s}, ${themeColors[c].l})`,
                          }}
                          title={language === 'en' ? themeColors[c].label_en : themeColors[c].label_bn}
                        />
                      ))}
                    </div>
                  </div>

                  {/* Language */}
                  <div>
                    <p className="text-xs font-medium text-muted-foreground mb-2 uppercase tracking-wider">
                      {language === 'en' ? 'Language' : 'ভাষা'}
                    </p>
                    <div className="flex gap-1">
                      <button
                        onClick={() => setLanguage('en')}
                        className={`flex-1 py-1.5 rounded-md text-xs font-medium transition-colors ${
                          language === 'en' ? 'bg-primary text-primary-foreground' : 'bg-secondary text-secondary-foreground'
                        }`}
                      >
                        English
                      </button>
                      <button
                        onClick={() => setLanguage('bn')}
                        className={`flex-1 py-1.5 rounded-md text-xs font-medium transition-colors ${
                          language === 'bn' ? 'bg-primary text-primary-foreground' : 'bg-secondary text-secondary-foreground'
                        }`}
                      >
                        বাংলা
                      </button>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Admin toggle */}
          {user && (
            <button
              onClick={toggleAdmin}
              className={`p-2 rounded-md transition-colors ${
                isAdmin ? 'text-accent bg-accent/10' : 'text-muted-foreground hover:text-foreground hover:bg-secondary'
              }`}
              title={t('nav.admin')}
            >
              <Shield size={18} />
            </button>
          )}

          {/* Cart */}
          <Link to="/cart" className="relative p-2 rounded-md text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors">
            <ShoppingCart size={18} />
            {itemCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 w-4.5 h-4.5 flex items-center justify-center rounded-full bg-primary text-primary-foreground text-[10px] font-bold min-w-[18px] h-[18px]">
                {itemCount}
              </span>
            )}
          </Link>

          {/* Auth */}
          {user ? (
            <div className="hidden md:flex items-center gap-2">
              <span className="text-sm text-muted-foreground">{user.name.split(' ')[0]}</span>
              <button
                onClick={logout}
                className="text-xs text-muted-foreground hover:text-foreground transition-colors"
              >
                {t('nav.logout')}
              </button>
            </div>
          ) : (
            <Link
              to="/login"
              className="hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-primary text-primary-foreground text-sm font-medium hover:opacity-90 transition-opacity"
            >
              <User size={14} />
              {t('nav.login')}
            </Link>
          )}

          {/* Mobile menu button */}
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="md:hidden p-2 rounded-md text-muted-foreground hover:text-foreground hover:bg-secondary"
          >
            {menuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="md:hidden overflow-hidden border-t border-border bg-card"
          >
            <nav className="container py-4 flex flex-col gap-2">
              {navLinks.map(link => (
                <Link
                  key={link.to}
                  to={link.to}
                  onClick={() => setMenuOpen(false)}
                  className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                    location.pathname === link.to ? 'bg-primary/10 text-primary' : 'text-foreground hover:bg-secondary'
                  }`}
                >
                  {link.label}
                </Link>
              ))}
              {user ? (
                <button
                  onClick={() => { logout(); setMenuOpen(false); }}
                  className="px-3 py-2 rounded-md text-sm text-left text-muted-foreground hover:bg-secondary"
                >
                  {t('nav.logout')} ({user.name})
                </button>
              ) : (
                <Link
                  to="/login"
                  onClick={() => setMenuOpen(false)}
                  className="px-3 py-2 rounded-md text-sm font-medium bg-primary text-primary-foreground text-center"
                >
                  {t('nav.login')}
                </Link>
              )}
            </nav>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Click outside to close settings */}
      {settingsOpen && (
        <div className="fixed inset-0 z-[-1]" onClick={() => setSettingsOpen(false)} />
      )}
    </header>
  );
};

export default Navbar;

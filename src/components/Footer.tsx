import React from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '@/context/LanguageContext';

const Footer = () => {
  const { t } = useLanguage();

  return (
    <footer className="border-t border-border bg-card mt-16">
      <div className="container py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div>
            <h3 className="font-display text-lg font-bold text-foreground mb-3">{t('brand')}</h3>
            <p className="text-sm text-muted-foreground leading-relaxed">{t('footer.about_text')}</p>
            <p className="text-sm text-muted-foreground mt-2">📍 {t('footer.address')}</p>
          </div>
          <div>
            <h4 className="font-body text-sm font-semibold text-foreground mb-3 uppercase tracking-wider">{t('footer.links')}</h4>
            <div className="flex flex-col gap-2">
              <Link to="/shop" className="text-sm text-muted-foreground hover:text-primary transition-colors">{t('nav.shop')}</Link>
              <Link to="/cart" className="text-sm text-muted-foreground hover:text-primary transition-colors">{t('nav.cart')}</Link>
              <Link to="/orders" className="text-sm text-muted-foreground hover:text-primary transition-colors">{t('nav.orders')}</Link>
            </div>
          </div>
          <div>
            <h4 className="font-body text-sm font-semibold text-foreground mb-3 uppercase tracking-wider">{t('footer.support')}</h4>
            <div className="flex flex-col gap-2">
              <span className="text-sm text-muted-foreground">{t('footer.contact')}</span>
              <span className="text-sm text-muted-foreground">{t('footer.faq')}</span>
              <span className="text-sm text-muted-foreground">{t('footer.shipping_info')}</span>
              <span className="text-sm text-muted-foreground">{t('footer.returns')}</span>
            </div>
          </div>
        </div>
        <div className="mt-8 pt-6 border-t border-border text-center">
          <p className="text-xs text-muted-foreground">
            © 2026 {t('brand')}. {t('footer.rights')}
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;

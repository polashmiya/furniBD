import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Truck, Headphones, Award } from 'lucide-react';
import { motion } from 'framer-motion';
import { useLanguage } from '@/context/LanguageContext';
import ProductCard from '@/components/ProductCard';
import type { Product, Category } from '@/types';
import { getProducts } from '@/data/products';
import { storage } from '@/services/storage';
import heroImage from '@/assets/hero-furniture.jpg';

const categoryImages: Record<Category, string> = {
  sofa: 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=400&q=80',
  bed: 'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?w=400&q=80',
  'dining-table': 'https://images.unsplash.com/photo-1617806118233-18e1de247200?w=400&q=80',
  chair: 'https://images.unsplash.com/photo-1592078615290-033ee584e267?w=400&q=80',
  wardrobe: 'https://images.unsplash.com/photo-1558997519-83ea9252edf8?w=400&q=80',
  'office-furniture': 'https://images.unsplash.com/photo-1518455027359-f3f8164ba6bd?w=400&q=80',
};

const categories: Category[] = ['sofa', 'bed', 'dining-table', 'chair', 'wardrobe', 'office-furniture'];

const HomePage = () => {
  const { t, language } = useLanguage();
  const products = getProducts();
  const featured = products.slice(0, 4);
  const recentIds = storage.get<string[]>('furnibd-recent', []);
  const recentProducts = recentIds.map(id => products.find(p => p.id === id)).filter(Boolean) as Product[];

  return (
    <div className="min-h-screen">
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0">
          <img src={heroImage} alt="Living room" className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-r from-background/95 via-background/70 to-transparent" />
        </div>
        <div className="container relative py-24 md:py-36 lg:py-44">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="max-w-lg"
          >
            <h1 className="font-display text-4xl md:text-5xl lg:text-6xl font-bold text-foreground leading-tight">
              {t('home.hero_title')}
            </h1>
            <p className="mt-4 text-base md:text-lg text-muted-foreground leading-relaxed">
              {t('home.hero_subtitle')}
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                to="/shop"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-primary text-primary-foreground font-medium hover:opacity-90 transition-opacity"
              >
                {t('home.shop_now')}
                <ArrowRight size={16} />
              </Link>
              <Link
                to="/shop"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-lg border border-border text-foreground font-medium hover:bg-secondary transition-colors"
              >
                {t('home.explore')}
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Categories */}
      <section className="container py-16">
        <h2 className="font-display text-2xl md:text-3xl font-bold text-foreground mb-8">
          {t('home.categories')}
        </h2>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {categories.map((cat, i) => (
            <motion.div
              key={cat}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.08 }}
            >
              <Link
                to={`/shop?category=${cat}`}
                className="group block rounded-lg overflow-hidden bg-card card-shadow hover:card-shadow-hover transition-all"
              >
                <div className="aspect-square overflow-hidden">
                  <img
                    src={categoryImages[cat]}
                    alt={t(`categories.${cat}`)}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    loading="lazy"
                  />
                </div>
                <p className="p-3 text-center text-sm font-medium text-foreground">
                  {t(`categories.${cat}`)}
                </p>
              </Link>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section className="hero-gradient">
        <div className="container py-14">
          <h2 className="font-display text-2xl md:text-3xl font-bold text-foreground mb-8 text-center">
            {t('home.why_us')}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              { icon: Award, title: t('home.quality'), desc: t('home.quality_desc') },
              { icon: Truck, title: t('home.delivery'), desc: t('home.delivery_desc') },
              { icon: Headphones, title: t('home.support'), desc: t('home.support_desc') },
            ].map((item, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 + i * 0.1 }}
                className="text-center p-6 rounded-lg bg-card card-shadow"
              >
                <item.icon size={32} className="mx-auto text-primary mb-3" />
                <h3 className="font-body text-base font-semibold text-foreground">{item.title}</h3>
                <p className="text-sm text-muted-foreground mt-1">{item.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <section className="container py-16">
        <div className="flex items-center justify-between mb-8">
          <h2 className="font-display text-2xl md:text-3xl font-bold text-foreground">
            {t('home.featured')}
          </h2>
          <Link to="/shop" className="text-sm text-primary font-medium hover:underline flex items-center gap-1">
            {t('nav.shop')} <ArrowRight size={14} />
          </Link>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
          {featured.map(p => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>

      {/* Recently Viewed */}
      {recentProducts.length > 0 && (
        <section className="container pb-16">
          <h2 className="font-display text-2xl font-bold text-foreground mb-6">
            {t('home.recently_viewed')}
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
            {recentProducts.slice(0, 4).map(p => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
};

export default HomePage;

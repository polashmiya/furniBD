import React, { useState, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import { motion } from 'framer-motion';
import { useLanguage } from '@/context/LanguageContext';
import ProductCard from '@/components/ProductCard';
import { getProducts } from '@/data/products';
import type { Category } from '@/types';

const categories: Category[] = ['sofa', 'bed', 'dining-table', 'chair', 'wardrobe', 'office-furniture'];

type SortOption = 'default' | 'price_low' | 'price_high' | 'rating';

const Shop = () => {
  const { t, language } = useLanguage();
  const [params, setParams] = useSearchParams();
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState<SortOption>('default');
  const activeCategory = params.get('category') || '';

  const products = getProducts();

  const filtered = useMemo(() => {
    let result = products;
    if (activeCategory) result = result.filter(p => p.category === activeCategory);
    if (search) {
      const q = search.toLowerCase();
      result = result.filter(p =>
        p.name_en.toLowerCase().includes(q) ||
        p.name_bn.includes(q) ||
        p.category.includes(q)
      );
    }
    switch (sort) {
      case 'price_low': return [...result].sort((a, b) => (a.discountPrice || a.price) - (b.discountPrice || b.price));
      case 'price_high': return [...result].sort((a, b) => (b.discountPrice || b.price) - (a.discountPrice || a.price));
      case 'rating': return [...result].sort((a, b) => b.rating - a.rating);
      default: return result;
    }
  }, [products, activeCategory, search, sort]);

  const setCategory = (cat: string) => {
    if (cat) params.set('category', cat);
    else params.delete('category');
    setParams(params);
  };

  return (
    <div className="container py-8">
      <h1 className="font-display text-3xl font-bold text-foreground mb-6">{t('shop.title')}</h1>

      {/* Filters bar */}
      <div className="flex flex-col md:flex-row gap-4 mb-8">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder={t('shop.search')}
            className="w-full pl-9 pr-4 py-2.5 rounded-lg border border-input bg-background text-foreground text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
          />
        </div>
        <select
          value={sort}
          onChange={e => setSort(e.target.value as SortOption)}
          className="px-4 py-2.5 rounded-lg border border-input bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-ring"
        >
          <option value="default">{t('shop.sort')}</option>
          <option value="price_low">{t('shop.price_low')}</option>
          <option value="price_high">{t('shop.price_high')}</option>
          <option value="rating">{t('shop.rating')}</option>
        </select>
      </div>

      {/* Category tabs */}
      <div className="flex flex-wrap gap-2 mb-8">
        <button
          onClick={() => setCategory('')}
          className={`px-4 py-1.5 rounded-full text-sm font-medium transition-colors ${
            !activeCategory ? 'bg-primary text-primary-foreground' : 'bg-secondary text-secondary-foreground hover:bg-muted'
          }`}
        >
          {t('shop.all')}
        </button>
        {categories.map(cat => (
          <button
            key={cat}
            onClick={() => setCategory(cat)}
            className={`px-4 py-1.5 rounded-full text-sm font-medium transition-colors ${
              activeCategory === cat ? 'bg-primary text-primary-foreground' : 'bg-secondary text-secondary-foreground hover:bg-muted'
            }`}
          >
            {t(`categories.${cat}`)}
          </button>
        ))}
      </div>

      {/* Products grid */}
      {filtered.length === 0 ? (
        <div className="text-center py-20">
          <p className="text-muted-foreground">{t('shop.no_results')}</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
          {filtered.map(p => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}
    </div>
  );
};

export default Shop;

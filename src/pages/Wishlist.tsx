import React from 'react';
import { useLanguage } from '@/context/LanguageContext';
import { useWishlist } from '@/context/WishlistContext';
import { getProducts } from '@/data/products';
import ProductCard from '@/components/ProductCard';
import { Heart } from 'lucide-react';
import { Link } from 'react-router-dom';

const Wishlist = () => {
  const { t } = useLanguage();
  const { items } = useWishlist();
  const products = getProducts();
  const wishlistProducts = items.map(id => products.find(p => p.id === id)).filter(Boolean) as typeof products;

  if (wishlistProducts.length === 0) {
    return (
      <div className="container py-20 text-center">
        <Heart size={48} className="mx-auto text-muted-foreground mb-4" />
        <h2 className="font-display text-xl font-bold text-foreground mb-2">{t('wishlist.empty')}</h2>
        <Link to="/shop" className="text-sm text-primary hover:underline">{t('cart.continue')}</Link>
      </div>
    );
  }

  return (
    <div className="container py-8">
      <h1 className="font-display text-3xl font-bold text-foreground mb-8">{t('wishlist.title')}</h1>
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
        {wishlistProducts.map(p => <ProductCard key={p.id} product={p} />)}
      </div>
    </div>
  );
};

export default Wishlist;

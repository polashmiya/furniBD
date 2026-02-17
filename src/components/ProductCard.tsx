import React from 'react';
import { Link } from 'react-router-dom';
import { Heart, ShoppingCart, Star } from 'lucide-react';
import { motion } from 'framer-motion';
import type { Product } from '@/types';
import { useLanguage } from '@/context/LanguageContext';
import { useCart } from '@/context/CartContext';
import { useWishlist } from '@/context/WishlistContext';
import { toast } from 'sonner';

interface Props {
  product: Product;
}

const ProductCard = ({ product }: Props) => {
  const { language, t } = useLanguage();
  const { addItem } = useCart();
  const { toggle, has } = useWishlist();
  const isWished = has(product.id);
  const name = language === 'en' ? product.name_en : product.name_bn;
  const discount = product.discountPrice ? Math.round((1 - product.discountPrice / product.price) * 100) : 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="group rounded-lg bg-card card-shadow hover:card-shadow-hover transition-all duration-300 overflow-hidden"
    >
      <Link to={`/product/${product.id}`} className="block relative aspect-[4/3] overflow-hidden bg-secondary">
        <img
          src={product.images[0]}
          alt={name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          loading="lazy"
        />
        {discount > 0 && (
          <span className="absolute top-3 left-3 px-2 py-0.5 rounded-md bg-destructive text-destructive-foreground text-xs font-bold">
            -{discount}%
          </span>
        )}
        <button
          onClick={(e) => {
            e.preventDefault();
            toggle(product.id);
            toast(isWished ? t('wishlist.removed') : t('wishlist.added'));
          }}
          className={`absolute top-3 right-3 p-2 rounded-full transition-all ${
            isWished ? 'bg-destructive/90 text-destructive-foreground' : 'bg-background/80 text-muted-foreground hover:bg-background'
          }`}
        >
          <Heart size={16} fill={isWished ? 'currentColor' : 'none'} />
        </button>
      </Link>

      <div className="p-4">
        <Link to={`/product/${product.id}`}>
          <h3 className="font-body text-sm font-medium text-foreground line-clamp-1 group-hover:text-primary transition-colors">
            {name}
          </h3>
        </Link>

        <div className="flex items-center gap-1 mt-1.5">
          <Star size={12} className="fill-accent text-accent" />
          <span className="text-xs text-muted-foreground">{product.rating}</span>
        </div>

        <div className="flex items-center justify-between mt-3">
          <div className="flex items-baseline gap-1.5">
            <span className="text-base font-semibold text-foreground">
              {t('common.bdt')}{(product.discountPrice || product.price).toLocaleString()}
            </span>
            {product.discountPrice && (
              <span className="text-xs text-muted-foreground line-through">
                {t('common.bdt')}{product.price.toLocaleString()}
              </span>
            )}
          </div>
          <button
            onClick={() => {
              if (product.stock < 1) return;
              addItem(product.id);
              toast.success(t('product.added'));
            }}
            disabled={product.stock < 1}
            className="p-2 rounded-md bg-primary text-primary-foreground hover:opacity-90 transition-opacity disabled:opacity-40"
          >
            <ShoppingCart size={14} />
          </button>
        </div>
      </div>
    </motion.div>
  );
};

export default ProductCard;

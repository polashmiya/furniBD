import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Star, ShoppingCart, Minus, Plus } from 'lucide-react';
import { motion } from 'framer-motion';
import { useLanguage } from '@/context/LanguageContext';
import { useCart } from '@/context/CartContext';
import { useAuth } from '@/context/AuthContext';
import { getProducts } from '@/data/products';
import ProductCard from '@/components/ProductCard';
import { storage } from '@/services/storage';
import { toast } from 'sonner';

const ProductDetails = () => {
  const { id } = useParams<{ id: string }>();
  const { t, language } = useLanguage();
  const { addItem } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [qty, setQty] = useState(1);
  const [reviewText, setReviewText] = useState('');
  const [reviewRating, setReviewRating] = useState(5);

  const products = getProducts();
  const product = products.find(p => p.id === id);

  useEffect(() => {
    if (!id) return;
    const recent = storage.get<string[]>('furnibd-recent', []);
    const updated = [id, ...recent.filter(r => r !== id)].slice(0, 8);
    storage.set('furnibd-recent', updated);
  }, [id]);

  if (!product) {
    return (
      <div className="container py-20 text-center">
        <p className="text-muted-foreground">Product not found</p>
        <Link to="/shop" className="text-primary mt-4 inline-block">{t('common.back')}</Link>
      </div>
    );
  }

  const name = language === 'en' ? product.name_en : product.name_bn;
  const desc = language === 'en' ? product.description_en : product.description_bn;
  const related = products.filter(p => p.category === product.category && p.id !== product.id).slice(0, 4);
  const discount = product.discountPrice ? Math.round((1 - product.discountPrice / product.price) * 100) : 0;

  const handleAddReview = () => {
    if (!user) { toast.error('Please login first'); return; }
    if (!reviewText.trim()) return;
    // Save to products (in-memory for this session)
    product.reviews.push({
      id: crypto.randomUUID(),
      userId: user.id,
      userName: user.name,
      rating: reviewRating,
      comment: reviewText,
      createdAt: new Date().toISOString(),
    });
    setReviewText('');
    toast.success('Review added!');
  };

  return (
    <div className="container py-8">
      <button onClick={() => navigate(-1)} className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground mb-6">
        <ArrowLeft size={16} /> {t('common.back')}
      </button>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-12">
        {/* Image */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="aspect-square rounded-lg overflow-hidden bg-secondary"
        >
          <img src={product.images[0]} alt={name} className="w-full h-full object-cover" />
        </motion.div>

        {/* Info */}
        <motion.div initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.1 }}>
          <h1 className="font-display text-2xl md:text-3xl font-bold text-foreground">{name}</h1>

          <div className="flex items-center gap-2 mt-2">
            <div className="flex items-center gap-0.5">
              {[1, 2, 3, 4, 5].map(s => (
                <Star key={s} size={14} className={s <= Math.round(product.rating) ? 'fill-accent text-accent' : 'text-muted'} />
              ))}
            </div>
            <span className="text-sm text-muted-foreground">({product.reviews.length} {t('product.reviews')})</span>
          </div>

          <div className="flex items-baseline gap-3 mt-4">
            <span className="text-3xl font-bold text-foreground">
              {t('common.bdt')}{(product.discountPrice || product.price).toLocaleString()}
            </span>
            {product.discountPrice && (
              <>
                <span className="text-lg text-muted-foreground line-through">
                  {t('common.bdt')}{product.price.toLocaleString()}
                </span>
                <span className="px-2 py-0.5 rounded bg-destructive/10 text-destructive text-xs font-bold">
                  -{discount}%
                </span>
              </>
            )}
          </div>

          <p className="text-sm text-muted-foreground mt-4 leading-relaxed">{desc}</p>

          <div className="mt-4">
            <span className={`text-sm font-medium ${product.stock > 0 ? 'text-primary' : 'text-destructive'}`}>
              {product.stock > 0 ? `${t('product.in_stock')} (${product.stock})` : t('product.out_of_stock')}
            </span>
          </div>

          {/* Quantity + Add to Cart */}
          <div className="flex items-center gap-4 mt-6">
            <div className="flex items-center border border-border rounded-lg">
              <button onClick={() => setQty(Math.max(1, qty - 1))} className="p-2 text-muted-foreground hover:text-foreground">
                <Minus size={16} />
              </button>
              <span className="w-10 text-center text-sm font-medium">{qty}</span>
              <button onClick={() => setQty(Math.min(product.stock, qty + 1))} className="p-2 text-muted-foreground hover:text-foreground">
                <Plus size={16} />
              </button>
            </div>
            <button
              onClick={() => {
                if (product.stock < 1) return;
                addItem(product.id, qty);
                toast.success(t('product.added'));
              }}
              disabled={product.stock < 1}
              className="flex-1 flex items-center justify-center gap-2 py-3 rounded-lg bg-primary text-primary-foreground font-medium hover:opacity-90 transition-opacity disabled:opacity-40"
            >
              <ShoppingCart size={16} /> {t('product.add_to_cart')}
            </button>
          </div>

          <Link
            to="/cart"
            onClick={() => {
              if (product.stock > 0) addItem(product.id, qty);
            }}
            className="block mt-3 text-center py-3 rounded-lg border border-border text-foreground font-medium hover:bg-secondary transition-colors"
          >
            {t('product.buy_now')}
          </Link>
        </motion.div>
      </div>

      {/* Reviews */}
      <section className="mt-16">
        <h2 className="font-display text-xl font-bold text-foreground mb-4">{t('product.reviews')}</h2>
        {product.reviews.length === 0 && (
          <p className="text-sm text-muted-foreground mb-4">No reviews yet.</p>
        )}
        {product.reviews.map(r => (
          <div key={r.id} className="py-3 border-b border-border">
            <div className="flex items-center gap-2">
              <span className="text-sm font-medium">{r.userName}</span>
              <div className="flex">
                {[1,2,3,4,5].map(s => <Star key={s} size={12} className={s <= r.rating ? 'fill-accent text-accent' : 'text-muted'} />)}
              </div>
            </div>
            <p className="text-sm text-muted-foreground mt-1">{r.comment}</p>
          </div>
        ))}
        {user && (
          <div className="mt-6 space-y-3">
            <h3 className="text-sm font-medium">{t('product.write_review')}</h3>
            <div className="flex gap-1">
              {[1,2,3,4,5].map(s => (
                <button key={s} onClick={() => setReviewRating(s)}>
                  <Star size={18} className={s <= reviewRating ? 'fill-accent text-accent' : 'text-muted'} />
                </button>
              ))}
            </div>
            <textarea
              value={reviewText}
              onChange={e => setReviewText(e.target.value)}
              rows={3}
              className="w-full rounded-lg border border-input bg-background p-3 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
              placeholder="Write your review..."
            />
            <button onClick={handleAddReview} className="px-4 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-medium">
              {t('common.save')}
            </button>
          </div>
        )}
      </section>

      {/* Related */}
      {related.length > 0 && (
        <section className="mt-16">
          <h2 className="font-display text-xl font-bold text-foreground mb-6">{t('product.related')}</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
            {related.map(p => <ProductCard key={p.id} product={p} />)}
          </div>
        </section>
      )}
    </div>
  );
};

export default ProductDetails;

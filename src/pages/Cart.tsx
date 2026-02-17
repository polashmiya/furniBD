import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Trash2, Minus, Plus, ShoppingBag } from 'lucide-react';
import { motion } from 'framer-motion';
import { useLanguage } from '@/context/LanguageContext';
import { useCart } from '@/context/CartContext';
import { useAuth } from '@/context/AuthContext';
import { getProducts } from '@/data/products';
import { storage } from '@/services/storage';
import { toast } from 'sonner';
import type { Order, ShippingInfo } from '@/types';

const CartPage = () => {
  const { t, language } = useLanguage();
  const { items, removeItem, updateQty, clearCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const products = getProducts();
  const [checkout, setCheckout] = useState(false);
  const [shipping, setShipping] = useState<ShippingInfo>({ name: '', phone: '', address: '', city: '', district: '' });

  const cartProducts = items.map(item => {
    const product = products.find(p => p.id === item.productId);
    return product ? { ...item, product } : null;
  }).filter(Boolean) as { productId: string; quantity: number; product: typeof products[0] }[];

  const total = cartProducts.reduce((sum, item) => sum + (item.product.discountPrice || item.product.price) * item.quantity, 0);

  const placeOrder = () => {
    if (!user) { toast.error('Please login first'); navigate('/login'); return; }
    if (!shipping.name || !shipping.phone || !shipping.address) {
      toast.error(t('auth.required'));
      return;
    }
    const order: Order = {
      orderId: `ORD-${Date.now()}`,
      userId: user.id,
      items: items,
      totalAmount: total,
      shippingInfo: shipping,
      paymentMethod: 'cod',
      status: 'pending',
      createdAt: new Date().toISOString(),
    };
    const orders = storage.get<Order[]>(`furnibd-orders-${user.id}`, []);
    orders.push(order);
    storage.set(`furnibd-orders-${user.id}`, orders);
    clearCart();
    toast.success(t('checkout.success'));
    navigate('/orders');
  };

  if (items.length === 0 && !checkout) {
    return (
      <div className="container py-20 text-center">
        <ShoppingBag size={48} className="mx-auto text-muted-foreground mb-4" />
        <h2 className="font-display text-xl font-bold text-foreground mb-2">{t('cart.empty')}</h2>
        <Link to="/shop" className="text-sm text-primary hover:underline">{t('cart.continue')}</Link>
      </div>
    );
  }

  return (
    <div className="container py-8">
      <h1 className="font-display text-3xl font-bold text-foreground mb-8">
        {checkout ? t('checkout.title') : t('cart.title')}
      </h1>

      {!checkout ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-4">
            {cartProducts.map(item => {
              const name = language === 'en' ? item.product.name_en : item.product.name_bn;
              const price = item.product.discountPrice || item.product.price;
              return (
                <motion.div
                  key={item.productId}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="flex gap-4 p-4 rounded-lg bg-card card-shadow"
                >
                  <img src={item.product.images[0]} alt={name} className="w-20 h-20 rounded-md object-cover" />
                  <div className="flex-1 min-w-0">
                    <Link to={`/product/${item.productId}`} className="text-sm font-medium text-foreground hover:text-primary line-clamp-1">
                      {name}
                    </Link>
                    <p className="text-sm text-primary font-semibold mt-1">{t('common.bdt')}{price.toLocaleString()}</p>
                    <div className="flex items-center gap-3 mt-2">
                      <div className="flex items-center border border-border rounded-md">
                        <button onClick={() => updateQty(item.productId, item.quantity - 1)} className="p-1 text-muted-foreground"><Minus size={14} /></button>
                        <span className="w-8 text-center text-xs font-medium">{item.quantity}</span>
                        <button onClick={() => updateQty(item.productId, Math.min(item.product.stock, item.quantity + 1))} className="p-1 text-muted-foreground"><Plus size={14} /></button>
                      </div>
                      <button onClick={() => removeItem(item.productId)} className="text-muted-foreground hover:text-destructive"><Trash2 size={14} /></button>
                    </div>
                  </div>
                  <p className="text-sm font-semibold text-foreground whitespace-nowrap">
                    {t('common.bdt')}{(price * item.quantity).toLocaleString()}
                  </p>
                </motion.div>
              );
            })}
          </div>

          <div className="p-6 rounded-lg bg-card card-shadow h-fit sticky top-24 space-y-4">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">{t('cart.subtotal')} ({items.length} {t('cart.items')})</span>
              <span className="font-semibold text-foreground">{t('common.bdt')}{total.toLocaleString()}</span>
            </div>
            <div className="flex justify-between text-base font-bold border-t border-border pt-4">
              <span>{t('cart.total')}</span>
              <span className="text-primary">{t('common.bdt')}{total.toLocaleString()}</span>
            </div>
            <button
              onClick={() => setCheckout(true)}
              className="w-full py-3 rounded-lg bg-primary text-primary-foreground font-medium hover:opacity-90 transition-opacity"
            >
              {t('cart.checkout')}
            </button>
          </div>
        </div>
      ) : (
        <div className="max-w-lg mx-auto space-y-6">
          <h2 className="font-display text-xl font-semibold">{t('checkout.shipping')}</h2>
          {(['name', 'phone', 'address', 'city', 'district'] as const).map(field => (
            <div key={field}>
              <label className="text-sm font-medium text-foreground block mb-1">{t(`checkout.${field}`)}</label>
              <input
                value={shipping[field]}
                onChange={e => setShipping({ ...shipping, [field]: e.target.value })}
                className="w-full px-4 py-2.5 rounded-lg border border-input bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-ring"
              />
            </div>
          ))}
          <div className="p-4 rounded-lg bg-secondary">
            <p className="text-sm font-medium">{t('checkout.payment')}</p>
            <p className="text-sm text-muted-foreground mt-1">✅ {t('checkout.cod')}</p>
          </div>
          <div className="flex justify-between font-bold text-lg border-t border-border pt-4">
            <span>{t('cart.total')}</span>
            <span className="text-primary">{t('common.bdt')}{total.toLocaleString()}</span>
          </div>
          <div className="flex gap-3">
            <button onClick={() => setCheckout(false)} className="flex-1 py-3 rounded-lg border border-border text-foreground font-medium hover:bg-secondary">
              {t('common.back')}
            </button>
            <button onClick={placeOrder} className="flex-1 py-3 rounded-lg bg-primary text-primary-foreground font-medium hover:opacity-90">
              {t('checkout.place_order')}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default CartPage;

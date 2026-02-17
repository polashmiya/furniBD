import React from 'react';
import { useLanguage } from '@/context/LanguageContext';
import { useAuth } from '@/context/AuthContext';
import { storage } from '@/services/storage';
import type { Order } from '@/types';
import { getProducts } from '@/data/products';
import { Package } from 'lucide-react';
import { Link } from 'react-router-dom';

const Orders = () => {
  const { t, language } = useLanguage();
  const { user } = useAuth();
  const products = getProducts();

  if (!user) {
    return (
      <div className="container py-20 text-center">
        <p className="text-muted-foreground mb-4">Please login to view orders.</p>
        <Link to="/login" className="text-primary hover:underline">{t('nav.login')}</Link>
      </div>
    );
  }

  const orders = storage.get<Order[]>(`furnibd-orders-${user.id}`, []).reverse();

  if (orders.length === 0) {
    return (
      <div className="container py-20 text-center">
        <Package size={48} className="mx-auto text-muted-foreground mb-4" />
        <h2 className="font-display text-xl font-bold text-foreground mb-2">{t('orders.empty')}</h2>
        <Link to="/shop" className="text-sm text-primary hover:underline">{t('cart.continue')}</Link>
      </div>
    );
  }

  const statusColors: Record<string, string> = {
    pending: 'bg-accent/20 text-accent',
    confirmed: 'bg-primary/20 text-primary',
    shipped: 'bg-primary/20 text-primary',
    delivered: 'bg-primary/20 text-primary',
  };

  return (
    <div className="container py-8">
      <h1 className="font-display text-3xl font-bold text-foreground mb-8">{t('orders.title')}</h1>
      <div className="space-y-4">
        {orders.map(order => (
          <div key={order.orderId} className="p-4 rounded-lg bg-card card-shadow">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <div>
                <span className="text-sm font-mono text-muted-foreground">{order.orderId}</span>
                <span className="text-xs text-muted-foreground ml-2">
                  {new Date(order.createdAt).toLocaleDateString()}
                </span>
              </div>
              <span className={`px-2 py-0.5 rounded text-xs font-medium ${statusColors[order.status]}`}>
                {order.status.toUpperCase()}
              </span>
            </div>
            <div className="space-y-2">
              {order.items.map(item => {
                const p = products.find(prod => prod.id === item.productId);
                if (!p) return null;
                return (
                  <div key={item.productId} className="flex items-center gap-3 text-sm">
                    <img src={p.images[0]} alt="" className="w-10 h-10 rounded object-cover" />
                    <span className="text-foreground flex-1">{language === 'en' ? p.name_en : p.name_bn}</span>
                    <span className="text-muted-foreground">×{item.quantity}</span>
                  </div>
                );
              })}
            </div>
            <div className="mt-3 pt-3 border-t border-border flex justify-between text-sm">
              <span className="text-muted-foreground">{t('orders.total')}</span>
              <span className="font-semibold text-primary">{t('common.bdt')}{order.totalAmount.toLocaleString()}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Orders;

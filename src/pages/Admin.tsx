import React, { useState } from 'react';
import { useLanguage } from '@/context/LanguageContext';
import { useAuth } from '@/context/AuthContext';
import { getProducts, saveProducts } from '@/data/products';
import type { Product, Category } from '@/types';
import { Plus, Trash2, Edit2, Package } from 'lucide-react';
import { toast } from 'sonner';
import { Link } from 'react-router-dom';

const categories: Category[] = ['sofa', 'bed', 'dining-table', 'chair', 'wardrobe', 'office-furniture'];

const Admin = () => {
  const { t, language } = useLanguage();
  const { user, isAdmin } = useAuth();
  const [products, setProducts] = useState(getProducts());
  const [editing, setEditing] = useState<Product | null>(null);
  const [showForm, setShowForm] = useState(false);

  const emptyProduct: Product = {
    id: '', name_en: '', name_bn: '', description_en: '', description_bn: '',
    price: 0, stock: 0, category: 'sofa', images: [''], rating: 0, reviews: [],
  };

  const [form, setForm] = useState<Product>(emptyProduct);

  if (!user || !isAdmin) {
    return (
      <div className="container py-20 text-center">
        <p className="text-muted-foreground mb-4">Admin access required.</p>
        <Link to="/" className="text-primary hover:underline">{t('nav.home')}</Link>
      </div>
    );
  }

  const handleSave = () => {
    let updated: Product[];
    if (editing) {
      updated = products.map(p => p.id === editing.id ? { ...form, id: editing.id } : p);
    } else {
      updated = [...products, { ...form, id: `p-${Date.now()}` }];
    }
    saveProducts(updated);
    setProducts(updated);
    setShowForm(false);
    setEditing(null);
    setForm(emptyProduct);
    toast.success(editing ? 'Product updated!' : 'Product added!');
  };

  const handleDelete = (id: string) => {
    const updated = products.filter(p => p.id !== id);
    saveProducts(updated);
    setProducts(updated);
    toast.success('Product deleted!');
  };

  const startEdit = (p: Product) => {
    setForm(p);
    setEditing(p);
    setShowForm(true);
  };

  return (
    <div className="container py-8">
      <div className="flex items-center justify-between mb-8">
        <h1 className="font-display text-3xl font-bold text-foreground">{t('admin.title')}</h1>
        <button
          onClick={() => { setShowForm(true); setEditing(null); setForm(emptyProduct); }}
          className="flex items-center gap-2 px-4 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-medium"
        >
          <Plus size={16} /> {t('admin.add_product')}
        </button>
      </div>

      {showForm && (
        <div className="mb-8 p-6 rounded-lg bg-card card-shadow space-y-4">
          <h2 className="font-display text-lg font-semibold">{editing ? t('admin.edit_product') : t('admin.add_product')}</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <input placeholder="Name (EN)" value={form.name_en} onChange={e => setForm({ ...form, name_en: e.target.value })} className="px-4 py-2.5 rounded-lg border border-input bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
            <input placeholder="Name (BN)" value={form.name_bn} onChange={e => setForm({ ...form, name_bn: e.target.value })} className="px-4 py-2.5 rounded-lg border border-input bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
            <input placeholder="Price" type="number" value={form.price || ''} onChange={e => setForm({ ...form, price: +e.target.value })} className="px-4 py-2.5 rounded-lg border border-input bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
            <input placeholder="Stock" type="number" value={form.stock || ''} onChange={e => setForm({ ...form, stock: +e.target.value })} className="px-4 py-2.5 rounded-lg border border-input bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
            <select value={form.category} onChange={e => setForm({ ...form, category: e.target.value as Category })} className="px-4 py-2.5 rounded-lg border border-input bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-ring">
              {categories.map(c => <option key={c} value={c}>{t(`categories.${c}`)}</option>)}
            </select>
            <input placeholder="Image URL" value={form.images[0]} onChange={e => setForm({ ...form, images: [e.target.value] })} className="px-4 py-2.5 rounded-lg border border-input bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
          </div>
          <div className="flex gap-3">
            <button onClick={handleSave} className="px-4 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-medium">{t('common.save')}</button>
            <button onClick={() => { setShowForm(false); setEditing(null); }} className="px-4 py-2 rounded-lg border border-border text-foreground text-sm">{t('common.cancel')}</button>
          </div>
        </div>
      )}

      <div className="space-y-3">
        {products.map(p => (
          <div key={p.id} className="flex items-center gap-4 p-3 rounded-lg bg-card card-shadow">
            <img src={p.images[0]} alt="" className="w-12 h-12 rounded object-cover" />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-foreground truncate">{language === 'en' ? p.name_en : p.name_bn}</p>
              <p className="text-xs text-muted-foreground">{t('common.bdt')}{p.price.toLocaleString()} · {t('admin.stock')}: {p.stock}</p>
            </div>
            <div className="flex gap-2">
              <button onClick={() => startEdit(p)} className="p-2 rounded-md text-muted-foreground hover:text-foreground hover:bg-secondary"><Edit2 size={14} /></button>
              <button onClick={() => handleDelete(p.id)} className="p-2 rounded-md text-muted-foreground hover:text-destructive hover:bg-destructive/10"><Trash2 size={14} /></button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Admin;

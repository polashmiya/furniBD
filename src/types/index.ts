export interface Product {
  id: string;
  name_en: string;
  name_bn: string;
  description_en: string;
  description_bn: string;
  price: number;
  discountPrice?: number;
  stock: number;
  category: Category;
  images: string[];
  rating: number;
  reviews: Review[];
}

export type Category = 'sofa' | 'bed' | 'dining-table' | 'chair' | 'wardrobe' | 'office-furniture';

export interface Review {
  id: string;
  userId: string;
  userName: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  password: string;
}

export interface CartItem {
  productId: string;
  quantity: number;
}

export interface Order {
  orderId: string;
  userId: string;
  items: CartItem[];
  totalAmount: number;
  shippingInfo: ShippingInfo;
  paymentMethod: 'cod';
  status: 'pending' | 'confirmed' | 'shipped' | 'delivered';
  createdAt: string;
}

export interface ShippingInfo {
  name: string;
  phone: string;
  address: string;
  city: string;
  district: string;
}

export type Language = 'en' | 'bn';
export type ThemeMode = 'light' | 'dark' | 'system';
export type ThemeColor = 'green' | 'brown' | 'blue' | 'teal';

export interface ThemeColorConfig {
  h: number;
  s: string;
  l: string;
  label_en: string;
  label_bn: string;
}

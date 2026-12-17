import type { AndroidSymbol, SFSymbol } from 'expo-symbols';

export type UserRole = 'customer' | 'admin';

export interface DemoUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
}

export interface ProductIconSpec {
  ios: SFSymbol;
  android: AndroidSymbol;
  web: AndroidSymbol;
}

export interface Product {
  id: string;
  name: string;
  category: string;
  price: number;
  stock: number;
  description: string;
  highlights: string[];
  rating: number;
  accentColor: string;
  icon: ProductIconSpec;
}

export interface CartItem {
  productId: string;
  quantity: number;
}

export interface CartItemDetail {
  product: Product;
  quantity: number;
  lineTotal: number;
}

export interface OrderItem {
  productId: string;
  name: string;
  unitPrice: number;
  quantity: number;
  lineTotal: number;
}

export type OrderStatus = 'Confirmed' | 'Processing' | 'Shipped';

export interface Order {
  id: string;
  createdAt: string;
  customerName: string;
  customerEmail: string;
  items: OrderItem[];
  subtotal: number;
  shipping: number;
  total: number;
  note?: string;
  status: OrderStatus;
}

export interface NewProductInput {
  name: string;
  category: string;
  price: number;
  stock: number;
  description: string;
  highlights?: string[];
}

export interface AIRecommendationItem {
  product: Product;
  score: number;
  reason: string;
}

export interface AIRecommendationResult {
  source: 'local' | 'external';
  summary: string;
  recommendations: AIRecommendationItem[];
  usedFallbackNotice?: string;
}

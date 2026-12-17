import type { DemoUser, Product, ProductIconSpec } from '@/types/ecommerce';

export interface DemoCredential {
  role: 'customer' | 'admin';
  label: string;
  email: string;
  password: string;
  user: DemoUser;
}

export const DEMO_CREDENTIALS: Record<'customer' | 'admin', DemoCredential> = {
  customer: {
    role: 'customer',
    label: 'Demo Customer',
    email: 'customer@demo.com',
    password: 'demo123',
    user: {
      id: 'user-customer-1',
      name: 'Alex Rivera (Customer)',
      email: 'customer@demo.com',
      role: 'customer',
    },
  },
  admin: {
    role: 'admin',
    label: 'Demo Admin',
    email: 'admin@demo.com',
    password: 'admin123',
    user: {
      id: 'user-admin-1',
      name: 'Morgan Lee (Admin)',
      email: 'admin@demo.com',
      role: 'admin',
    },
  },
};

export const CATEGORY_ICON_MAP: Record<string, { accentColor: string; icon: ProductIconSpec }> = {
  Audio: {
    accentColor: '#4F46E5',
    icon: { ios: 'headphones', android: 'headphones', web: 'headphones' },
  },
  Wearables: {
    accentColor: '#0EA5E9',
    icon: { ios: 'applewatch', android: 'watch', web: 'watch' },
  },
  Workspace: {
    accentColor: '#10B981',
    icon: { ios: 'keyboard', android: 'keyboard', web: 'keyboard' },
  },
  'Smart Home': {
    accentColor: '#F59E0B',
    icon: { ios: 'lightbulb.fill', android: 'lightbulb', web: 'lightbulb' },
  },
  Accessories: {
    accentColor: '#EC4899',
    icon: { ios: 'bolt.fill', android: 'bolt', web: 'bolt' },
  },
};

export const DEFAULT_PRODUCT_VISUAL = {
  accentColor: '#6366F1',
  icon: { ios: 'shippingbox.fill', android: 'inventory_2', web: 'inventory_2' } as ProductIconSpec,
};

export const INITIAL_PRODUCTS: Product[] = [
  {
    id: 'prod-1',
    name: 'AeroBuds Pro ANC',
    category: 'Audio',
    price: 149.0,
    stock: 14,
    description:
      'Active noise-cancelling wireless earbuds with 30-hour USB-C charging case, spatial audio, and sweat-resistant seal for commute or gym.',
    highlights: ['wireless', 'anc', 'noise cancelling', 'commute', 'travel', 'gym', 'usb-c', 'music'],
    rating: 4.8,
    accentColor: '#4F46E5',
    icon: { ios: 'earbuds', android: 'earbuds', web: 'earbuds' },
  },
  {
    id: 'prod-2',
    name: 'PulseFit Watch S2',
    category: 'Wearables',
    price: 199.0,
    stock: 8,
    description:
      'AMOLED fitness smartwatch with dual-band GPS, continuous heart-rate & sleep insights, and 7-day battery life.',
    highlights: ['fitness', 'running', 'workout', 'gym', 'health', 'smartwatch', 'gps', 'sleep'],
    rating: 4.7,
    accentColor: '#0EA5E9',
    icon: { ios: 'applewatch', android: 'watch', web: 'watch' },
  },
  {
    id: 'prod-3',
    name: 'KeyCraft Mechanical 75%',
    category: 'Workspace',
    price: 129.0,
    stock: 12,
    description:
      'Compact hot-swappable wireless mechanical keyboard with tactile switches, aluminum frame, and multi-device Bluetooth pairing.',
    highlights: ['office', 'wfh', 'desk', 'coding', 'typing', 'gaming', 'wireless', 'productivity'],
    rating: 4.9,
    accentColor: '#10B981',
    icon: { ios: 'keyboard', android: 'keyboard', web: 'keyboard' },
  },
  {
    id: 'prod-4',
    name: 'Lumina Smart Desk Lamp',
    category: 'Smart Home',
    price: 64.0,
    stock: 19,
    description:
      'Glare-free LED task lamp with auto-dimming ambient sensor, warm-to-cool color tuning, and built-in USB-C phone charging port.',
    highlights: ['desk', 'office', 'wfh', 'reading', 'study', 'smart', 'lighting', 'gift'],
    rating: 4.6,
    accentColor: '#F59E0B',
    icon: { ios: 'lightbulb.fill', android: 'lightbulb', web: 'lightbulb' },
  },
  {
    id: 'prod-5',
    name: 'Nomad 65W GaN Charger',
    category: 'Accessories',
    price: 39.0,
    stock: 25,
    description:
      'Pocket-sized 3-port GaN fast charger capable of powering a laptop, tablet, and phone simultaneously with foldable prongs.',
    highlights: ['travel', 'charging', 'usb-c', 'laptop', 'phone', 'power', 'budget', 'gift'],
    rating: 4.8,
    accentColor: '#EC4899',
    icon: { ios: 'bolt.fill', android: 'bolt', web: 'bolt' },
  },
  {
    id: 'prod-6',
    name: 'StudioWave Over-Ear Headphones',
    category: 'Audio',
    price: 249.0,
    stock: 3,
    description:
      'Reference-grade wireless headphones featuring plush memory foam cushions, 45-hour battery, and lossless USB-C wired playback.',
    highlights: ['music', 'studio', 'focus', 'travel', 'flight', 'premium', 'wireless', 'anc'],
    rating: 4.9,
    accentColor: '#7C3AED',
    icon: { ios: 'headphones', android: 'headphones', web: 'headphones' },
  },
  {
    id: 'prod-7',
    name: 'MagDock 3-in-1 Stand',
    category: 'Accessories',
    price: 54.0,
    stock: 0,
    description:
      'Weighted magnetic bedside & desk charging dock for phone, smartwatch, and wireless earbuds.',
    highlights: ['charging', 'wireless', 'desk', 'bedside', 'gift', 'stand'],
    rating: 4.5,
    accentColor: '#F43F5E',
    icon: { ios: 'battery.100percent.bolt', android: 'battery_charging_full', web: 'battery_charging_full' },
  },
  {
    id: 'prod-8',
    name: 'ErgoRise Laptop Stand',
    category: 'Workspace',
    price: 45.0,
    stock: 16,
    description:
      'Foldable anodized aluminum laptop riser that elevates your screen to eye level and improves airflow during long work sessions.',
    highlights: ['office', 'wfh', 'ergonomic', 'laptop', 'desk', 'travel', 'budget', 'study'],
    rating: 4.7,
    accentColor: '#0D9488',
    icon: { ios: 'laptopcomputer', android: 'laptop_mac', web: 'laptop_mac' },
  },
];

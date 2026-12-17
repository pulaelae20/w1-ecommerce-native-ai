import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';

import {
  CATEGORY_ICON_MAP,
  DEFAULT_PRODUCT_VISUAL,
  DEMO_CREDENTIALS,
  INITIAL_PRODUCTS,
} from '@/data/mock-products';
import type {
  CartItem,
  CartItemDetail,
  DemoUser,
  NewProductInput,
  Order,
  OrderItem,
  Product,
  UserRole,
} from '@/types/ecommerce';

const FREE_SHIPPING_THRESHOLD = 100;
const STANDARD_SHIPPING_FEE = 6.99;

interface ActionResult {
  ok: boolean;
  message: string;
}

interface PlaceOrderResult {
  ok: boolean;
  order?: Order;
  message: string;
}

interface AddProductResult {
  ok: boolean;
  product?: Product;
  message: string;
}

interface StoreContextValue {
  user: DemoUser | null;
  products: Product[];
  categories: string[];
  cart: CartItem[];
  cartDetails: CartItemDetail[];
  cartCount: number;
  cartSubtotal: number;
  cartShipping: number;
  cartTotal: number;
  orders: Order[];
  loginAsDemo: (role: UserRole) => void;
  loginWithCredentials: (email: string, password: string) => ActionResult;
  logout: () => void;
  getProductById: (id: string) => Product | undefined;
  getCartQuantity: (productId: string) => number;
  addToCart: (productId: string, quantity?: number) => ActionResult;
  updateCartQuantity: (productId: string, nextQuantity: number) => void;
  removeFromCart: (productId: string) => void;
  clearCart: () => void;
  placeOrder: (note?: string) => PlaceOrderResult;
  addProduct: (input: NewProductInput) => AddProductResult;
  updateProductInventory: (
    productId: string,
    updates: { price?: number; stock?: number }
  ) => ActionResult;
}

const StoreContext = createContext<StoreContextValue | null>(null);

function roundCurrency(value: number): number {
  return Math.round(value * 100) / 100;
}

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<DemoUser | null>(null);
  const [products, setProducts] = useState<Product[]>(INITIAL_PRODUCTS);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);

  const categories = useMemo(() => {
    const unique = Array.from(new Set(products.map((p) => p.category)));
    return ['All', ...unique];
  }, [products]);

  const productMap = useMemo(() => {
    return new Map(products.map((p) => [p.id, p]));
  }, [products]);

  const cartDetails = useMemo<CartItemDetail[]>(() => {
    const list: CartItemDetail[] = [];
    for (const item of cart) {
      if (item.quantity <= 0) continue;
      const product = productMap.get(item.productId);
      if (!product || product.stock <= 0) continue;
      const safeQty = Math.min(item.quantity, product.stock);
      list.push({
        product,
        quantity: safeQty,
        lineTotal: roundCurrency(product.price * safeQty),
      });
    }
    return list;
  }, [cart, productMap]);

  const cartCount = useMemo(
    () => cartDetails.reduce((sum, item) => sum + item.quantity, 0),
    [cartDetails]
  );

  const cartSubtotal = useMemo(
    () => roundCurrency(cartDetails.reduce((sum, item) => sum + item.lineTotal, 0)),
    [cartDetails]
  );

  const cartShipping = useMemo(() => {
    if (cartDetails.length === 0) return 0;
    return cartSubtotal >= FREE_SHIPPING_THRESHOLD ? 0 : STANDARD_SHIPPING_FEE;
  }, [cartDetails.length, cartSubtotal]);

  const cartTotal = useMemo(
    () => roundCurrency(cartSubtotal + cartShipping),
    [cartSubtotal, cartShipping]
  );

  const loginAsDemo = useCallback((role: UserRole) => {
    setUser(DEMO_CREDENTIALS[role].user);
  }, []);

  const loginWithCredentials = useCallback((email: string, password: string): ActionResult => {
    const normalizedEmail = email.trim().toLowerCase();
    const trimmedPassword = password.trim();

    if (!normalizedEmail || !trimmedPassword) {
      return { ok: false, message: 'Please enter both email and password.' };
    }

    const match = Object.values(DEMO_CREDENTIALS).find(
      (cred) => cred.email.toLowerCase() === normalizedEmail && cred.password === trimmedPassword
    );

    if (!match) {
      return {
        ok: false,
        message: 'Invalid demo credentials. Use the quick-fill buttons or 1-tap sign in.',
      };
    }

    setUser(match.user);
    return { ok: true, message: `Signed in as ${match.label}.` };
  }, []);

  const logout = useCallback(() => {
    setUser(null);
  }, []);

  const getProductById = useCallback(
    (id: string) => productMap.get(id),
    [productMap]
  );

  const getCartQuantity = useCallback(
    (productId: string) => cart.find((item) => item.productId === productId)?.quantity ?? 0,
    [cart]
  );

  const addToCart = useCallback(
    (productId: string, quantity = 1): ActionResult => {
      const product = productMap.get(productId);
      if (!product) {
        return { ok: false, message: 'Product could not be found.' };
      }
      if (product.stock <= 0) {
        return { ok: false, message: `${product.name} is currently out of stock.` };
      }
      const requested = Math.max(1, Math.floor(Number.isFinite(quantity) ? quantity : 1));
      const existing = cart.find((item) => item.productId === productId)?.quantity ?? 0;

      if (existing >= product.stock) {
        return {
          ok: false,
          message: `Maximum available stock (${product.stock}) already in cart.`,
        };
      }

      const nextQty = Math.min(existing + requested, product.stock);
      const actuallyAdded = nextQty - existing;

      setCart((prev) => {
        const idx = prev.findIndex((item) => item.productId === productId);
        if (idx === -1) {
          return [...prev, { productId, quantity: nextQty }];
        }
        return prev.map((item) =>
          item.productId === productId ? { ...item, quantity: nextQty } : item
        );
      });

      return {
        ok: true,
        message:
          actuallyAdded < requested
            ? `Added ${actuallyAdded} ${product.name} (reached stock limit of ${product.stock}).`
            : `Added ${actuallyAdded} × ${product.name} to cart.`,
      };
    },
    [cart, productMap]
  );

  const updateCartQuantity = useCallback(
    (productId: string, nextQuantity: number) => {
      if (!Number.isFinite(nextQuantity)) return;
      const rounded = Math.floor(nextQuantity);

      if (rounded <= 0) {
        setCart((prev) => prev.filter((item) => item.productId !== productId));
        return;
      }

      const product = productMap.get(productId);
      if (!product || product.stock <= 0) {
        setCart((prev) => prev.filter((item) => item.productId !== productId));
        return;
      }

      const clamped = Math.min(rounded, product.stock);
      setCart((prev) =>
        prev.map((item) =>
          item.productId === productId ? { ...item, quantity: clamped } : item
        )
      );
    },
    [productMap]
  );

  const removeFromCart = useCallback((productId: string) => {
    setCart((prev) => prev.filter((item) => item.productId !== productId));
  }, []);

  const clearCart = useCallback(() => {
    setCart([]);
  }, []);

  const placeOrder = useCallback(
    (note?: string): PlaceOrderResult => {
      if (!user) {
        return { ok: false, message: 'Please sign in before placing an order.' };
      }
      if (cartDetails.length === 0) {
        return { ok: false, message: 'Your cart is empty.' };
      }

      for (const item of cartDetails) {
        const latest = productMap.get(item.product.id);
        if (!latest || latest.stock < item.quantity) {
          return {
            ok: false,
            message: `${item.product.name} no longer has enough stock.`,
          };
        }
      }

      const orderItems: OrderItem[] = cartDetails.map((item) => ({
        productId: item.product.id,
        name: item.product.name,
        unitPrice: item.product.price,
        quantity: item.quantity,
        lineTotal: item.lineTotal,
      }));

      const deductedById = new Map(orderItems.map((i) => [i.productId, i.quantity]));

      setProducts((prev) =>
        prev.map((p) => {
          const used = deductedById.get(p.id);
          if (!used) return p;
          return { ...p, stock: Math.max(0, p.stock - used) };
        })
      );

      const newOrder: Order = {
        id: `ORD-${1001 + orders.length}`,
        createdAt: new Date().toISOString(),
        customerName: user.name,
        customerEmail: user.email,
        items: orderItems,
        subtotal: cartSubtotal,
        shipping: cartShipping,
        total: cartTotal,
        note: note?.trim() ? note.trim() : undefined,
        status: 'Confirmed',
      };

      setOrders((prev) => [newOrder, ...prev]);
      setCart([]);

      return {
        ok: true,
        order: newOrder,
        message: `Order ${newOrder.id} confirmed!`,
      };
    },
    [user, cartDetails, productMap, orders.length, cartSubtotal, cartShipping, cartTotal]
  );

  const addProduct = useCallback(
    (input: NewProductInput): AddProductResult => {
      if (user?.role !== 'admin') {
        return { ok: false, message: 'Admin privileges required.' };
      }

      const name = input.name.trim();
      const category = input.category.trim();
      const description = input.description.trim();

      if (!name) return { ok: false, message: 'Product name is required.' };
      if (!category) return { ok: false, message: 'Category is required.' };
      if (!Number.isFinite(input.price) || input.price <= 0) {
        return { ok: false, message: 'Price must be greater than $0.' };
      }
      if (!Number.isFinite(input.stock) || input.stock < 0) {
        return { ok: false, message: 'Stock cannot be negative.' };
      }

      const visual = CATEGORY_ICON_MAP[category] ?? DEFAULT_PRODUCT_VISUAL;
      const newProduct: Product = {
        id: `prod-${Date.now()}`,
        name,
        category,
        price: roundCurrency(input.price),
        stock: Math.floor(input.stock),
        description: description || `${name} in ${category}.`,
        highlights:
          input.highlights && input.highlights.length > 0
            ? input.highlights
            : [category.toLowerCase(), ...name.toLowerCase().split(/\s+/)],
        rating: 4.8,
        accentColor: visual.accentColor,
        icon: visual.icon,
      };

      setProducts((prev) => [newProduct, ...prev]);
      return { ok: true, product: newProduct, message: `Added "${newProduct.name}" to catalog.` };
    },
    [user]
  );

  const updateProductInventory = useCallback(
    (productId: string, updates: { price?: number; stock?: number }): ActionResult => {
      if (user?.role !== 'admin') {
        return { ok: false, message: 'Admin privileges required.' };
      }

      const existing = productMap.get(productId);
      if (!existing) {
        return { ok: false, message: 'Product not found.' };
      }

      const nextPrice =
        updates.price !== undefined ? roundCurrency(updates.price) : existing.price;
      const nextStock =
        updates.stock !== undefined ? Math.floor(updates.stock) : existing.stock;

      if (!Number.isFinite(nextPrice) || nextPrice <= 0) {
        return { ok: false, message: 'Price must be greater than $0.' };
      }
      if (!Number.isFinite(nextStock) || nextStock < 0) {
        return { ok: false, message: 'Stock cannot be negative.' };
      }

      setProducts((prev) =>
        prev.map((p) =>
          p.id === productId ? { ...p, price: nextPrice, stock: nextStock } : p
        )
      );

      setCart((prev) =>
        prev
          .map((item) =>
            item.productId === productId
              ? { ...item, quantity: Math.min(item.quantity, nextStock) }
              : item
          )
          .filter((item) => item.quantity > 0)
      );

      return { ok: true, message: `Updated ${existing.name}.` };
    },
    [user, productMap]
  );

  const value = useMemo<StoreContextValue>(
    () => ({
      user,
      products,
      categories,
      cart,
      cartDetails,
      cartCount,
      cartSubtotal,
      cartShipping,
      cartTotal,
      orders,
      loginAsDemo,
      loginWithCredentials,
      logout,
      getProductById,
      getCartQuantity,
      addToCart,
      updateCartQuantity,
      removeFromCart,
      clearCart,
      placeOrder,
      addProduct,
      updateProductInventory,
    }),
    [
      user,
      products,
      categories,
      cart,
      cartDetails,
      cartCount,
      cartSubtotal,
      cartShipping,
      cartTotal,
      orders,
      loginAsDemo,
      loginWithCredentials,
      logout,
      getProductById,
      getCartQuantity,
      addToCart,
      updateCartQuantity,
      removeFromCart,
      clearCart,
      placeOrder,
      addProduct,
      updateProductInventory,
    ]
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error('useStore must be used inside a StoreProvider');
  }
  return ctx;
}

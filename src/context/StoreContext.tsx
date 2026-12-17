import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, User } from 'firebase/auth';
import { DEFAULT_WHATSAPP_PLACEHOLDER } from '../config/storeConfig';
import { DEFAULT_PRODUCTS } from '../data/defaultProducts';
import { auth, googleProvider, isFirebaseConfigured } from '../lib/firebase';
import { fetchProducts, fetchPublicSettings } from '../services/firestoreService';
import { AppPage, CartItem, Product, StoreSettings, WhatsAppPrefill } from '../types/mayara';

interface OrderDraft {
  mode: 'cart' | 'direct';
  productId?: string;
  quantity: number;
  personalizedMessage: string;
}

interface StoreContextValue {
  currentPage: AppPage;
  selectedProductId: string | null;
  navigate: (page: AppPage, productId?: string) => void;
  products: Product[];
  productsLoading: boolean;
  productsFromDb: boolean;
  refreshProducts: () => Promise<void>;
  cart: CartItem[];
  cartCount: number;
  cartSubtotal: number;
  addToCart: (product: Product, quantity?: number, personalizedMessage?: string) => void;
  updateCartQuantity: (productId: string, quantity: number) => void;
  updateCartMessage: (productId: string, message: string) => void;
  removeFromCart: (productId: string) => void;
  clearCart: () => void;
  orderDraft: OrderDraft;
  startDirectOrder: (product: Product, quantity?: number, personalizedMessage?: string) => void;
  startCartCheckout: () => void;
  settings: StoreSettings;
  refreshSettings: () => Promise<void>;
  whatsappOpen: boolean;
  whatsappPrefill: WhatsAppPrefill;
  openWhatsAppComposer: (prefill?: WhatsAppPrefill) => void;
  closeWhatsAppComposer: () => void;
  toastMessage: string | null;
  dismissToast: () => void;
  authReady: boolean;
  user: User | null;
  signInWithGoogle: () => Promise<void>;
  signOutUser: () => Promise<void>;
  backendConnected: boolean;
}

const CART_STORAGE_KEY = 'mayara_cart_v1';

const StoreContext = createContext<StoreContextValue | undefined>(undefined);

function parseRouteFromHash(): { page: AppPage; productId: string | null } {
  const raw = window.location.hash.replace(/^#\/?/, '').trim();
  if (!raw) return { page: 'home', productId: null };
  const parts = raw.split('/').filter(Boolean);
  const head = parts[0]?.toLowerCase();
  if (head === 'shop') return { page: 'shop', productId: null };
  if (head === 'product' && parts[1]) return { page: 'product', productId: parts[1] };
  if (head === 'cart') return { page: 'cart', productId: null };
  if (head === 'order') return { page: 'order', productId: null };
  if (head === 'about') return { page: 'about', productId: null };
  if (head === 'contact') return { page: 'contact', productId: null };
  if (head === 'admin') return { page: 'admin', productId: null };
  return { page: 'home', productId: null };
}

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const initialRoute = parseRouteFromHash();
  const [currentPage, setCurrentPage] = useState<AppPage>(initialRoute.page);
  const [selectedProductId, setSelectedProductId] = useState<string | null>(
    initialRoute.productId
  );

  const [products, setProducts] = useState<Product[]>(DEFAULT_PRODUCTS);
  const [productsLoading, setProductsLoading] = useState<boolean>(true);
  const [productsFromDb, setProductsFromDb] = useState<boolean>(false);

  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem(CART_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // ignore storage errors
    }
    return [];
  });

  const [orderDraft, setOrderDraft] = useState<OrderDraft>({
    mode: 'direct',
    productId: DEFAULT_PRODUCTS[0].id,
    quantity: 1,
    personalizedMessage: '',
  });

  const [settings, setSettings] = useState<StoreSettings>({
    whatsappNumber: DEFAULT_WHATSAPP_PLACEHOLDER,
    confirmedCampaignCount: 0,
  });

  const [whatsappOpen, setWhatsappOpen] = useState(false);
  const [whatsappPrefill, setWhatsappPrefill] = useState<WhatsAppPrefill>({});
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // ignore storage errors
    }
  }, [cart]);

  useEffect(() => {
    const onHashChange = () => {
      const parsed = parseRouteFromHash();
      setCurrentPage(parsed.page);
      setSelectedProductId(parsed.productId);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
      setAuthReady(true);
    });
    return unsub;
  }, []);

  const refreshProducts = useCallback(async () => {
    setProductsLoading(true);
    try {
      const result = await fetchProducts();
      setProducts(result.products);
      setProductsFromDb(result.fromDatabase);
    } catch (err) {
      console.error('Failed to load products from database, using canonical catalog.', err);
      setProducts(DEFAULT_PRODUCTS);
      setProductsFromDb(false);
    } finally {
      setProductsLoading(false);
    }
  }, []);

  const refreshSettings = useCallback(async () => {
    try {
      const loaded = await fetchPublicSettings();
      setSettings(loaded);
    } catch (err) {
      console.error('Failed to load store settings:', err);
    }
  }, []);

  useEffect(() => {
    void refreshProducts();
    void refreshSettings();
  }, [refreshProducts, refreshSettings]);

  const navigate = useCallback((page: AppPage, productId?: string) => {
    const nextHash =
      page === 'home'
        ? '#/'
        : page === 'product' && productId
          ? `#/product/${productId}`
          : `#/${page}`;
    if (window.location.hash !== nextHash) {
      window.location.hash = nextHash;
    }
    setCurrentPage(page);
    setSelectedProductId(productId ?? null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const showToast = useCallback((message: string) => {
    setToastMessage(message);
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 3600);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  const addToCart = useCallback(
    (product: Product, quantity = 1, personalizedMessage = '') => {
      const safeQty = Math.max(1, Math.min(50, Math.round(quantity)));
      setCart((prev) => {
        const idx = prev.findIndex((item) => item.productId === product.id);
        if (idx >= 0) {
          const updated = [...prev];
          updated[idx] = {
            ...updated[idx],
            quantity: Math.min(50, updated[idx].quantity + safeQty),
            personalizedMessage:
              personalizedMessage.trim() || updated[idx].personalizedMessage,
          };
          return updated;
        }
        return [
          ...prev,
          {
            productId: product.id,
            productName: product.name,
            unitPrice: product.price,
            imageUrl: product.imageUrl,
            quantity: safeQty,
            personalizedMessage: personalizedMessage.trim(),
          },
        ];
      });
      showToast(`${product.name} added to your cart.`);
    },
    [showToast]
  );

  const updateCartQuantity = useCallback((productId: string, quantity: number) => {
    if (quantity <= 0) {
      setCart((prev) => prev.filter((item) => item.productId !== productId));
      return;
    }
    const safeQty = Math.max(1, Math.min(50, Math.round(quantity)));
    setCart((prev) =>
      prev.map((item) =>
        item.productId === productId ? { ...item, quantity: safeQty } : item
      )
    );
  }, []);

  const updateCartMessage = useCallback((productId: string, message: string) => {
    setCart((prev) =>
      prev.map((item) =>
        item.productId === productId ? { ...item, personalizedMessage: message } : item
      )
    );
  }, []);

  const removeFromCart = useCallback((productId: string) => {
    setCart((prev) => prev.filter((item) => item.productId !== productId));
  }, []);

  const clearCart = useCallback(() => {
    setCart([]);
  }, []);

  const startDirectOrder = useCallback(
    (product: Product, quantity = 1, personalizedMessage = '') => {
      setOrderDraft({
        mode: 'direct',
        productId: product.id,
        quantity: Math.max(1, quantity),
        personalizedMessage,
      });
      navigate('order');
    },
    [navigate]
  );

  const startCartCheckout = useCallback(() => {
    setOrderDraft({
      mode: 'cart',
      quantity: 1,
      personalizedMessage: '',
    });
    navigate('order');
  }, [navigate]);

  const openWhatsAppComposer = useCallback((prefill?: WhatsAppPrefill) => {
    setWhatsappPrefill(prefill ?? {});
    setWhatsappOpen(true);
  }, []);

  const closeWhatsAppComposer = useCallback(() => {
    setWhatsappOpen(false);
  }, []);

  const signInWithGoogle = useCallback(async () => {
    await signInWithPopup(auth, googleProvider);
  }, []);

  const signOutUser = useCallback(async () => {
    await signOut(auth);
  }, []);

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const cartSubtotal = cart.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);

  return (
    <StoreContext.Provider
      value={{
        currentPage,
        selectedProductId,
        navigate,
        products,
        productsLoading,
        productsFromDb,
        refreshProducts,
        cart,
        cartCount,
        cartSubtotal,
        addToCart,
        updateCartQuantity,
        updateCartMessage,
        removeFromCart,
        clearCart,
        orderDraft,
        startDirectOrder,
        startCartCheckout,
        settings,
        refreshSettings,
        whatsappOpen,
        whatsappPrefill,
        openWhatsAppComposer,
        closeWhatsAppComposer,
        toastMessage,
        dismissToast: () => setToastMessage(null),
        authReady,
        user,
        signInWithGoogle,
        signOutUser,
        backendConnected: isFirebaseConfigured,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error('useStore must be used inside StoreProvider');
  }
  return ctx;
}

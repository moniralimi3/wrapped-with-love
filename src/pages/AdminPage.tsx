import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Check,
  Database,
  Edit3,
  Inbox,
  Lock,
  LogOut,
  Package,
  Plus,
  RefreshCw,
  Settings,
  ShoppingCart,
  Trash2,
  X,
} from 'lucide-react';
import { ResilientImage } from '../components/ResilientImage';
import {
  CAMPAIGN_LIMIT,
  DELIVERY_ZONES,
  formatBDT,
  ORDER_STATUS_LIST,
} from '../config/storeConfig';
import { useStore } from '../context/StoreContext';
import { DEFAULT_PRODUCTS } from '../data/defaultProducts';
import {
  fetchInquiries,
  fetchOrders,
  removeProduct,
  saveProduct,
  savePublicSettings,
  seedDefaultProducts,
  updateInquiryStatus,
  updateOrderStatus,
} from '../services/firestoreService';
import { Inquiry, InquiryStatus, Order, OrderStatus, Product } from '../types/mayara';

type AdminTab = 'orders' | 'products' | 'inquiries';

interface ProductFormState {
  id: string;
  name: string;
  price: string;
  category: string;
  occasion: string;
  prepTime: string;
  imageUrl: string;
  description: string;
  includesText: string;
  featured: boolean;
  inStock: boolean;
  sortOrder: string;
}

const EMPTY_PRODUCT_FORM: ProductFormState = {
  id: '',
  name: '',
  price: '499',
  category: 'Gift Boxes',
  occasion: 'Birthdays · Friendship',
  prepTime: 'Made after order · Ready in 1–2 days',
  imageUrl: DEFAULT_PRODUCTS[0].imageUrl,
  description: '',
  includesText: 'Curated gift items\nKeepsake gift box\nRose-gold satin ribbon',
  featured: true,
  inStock: true,
  sortOrder: '10',
};

export function AdminPage() {
  const {
    authReady,
    user,
    signInWithGoogle,
    signOutUser,
    products,
    productsFromDb,
    refreshProducts,
    settings,
    refreshSettings,
  } = useStore();

  const [activeTab, setActiveTab] = useState<AdminTab>('orders');
  const [orders, setOrders] = useState<Order[]>([]);
  const [inquiries, setInquiries] = useState<Inquiry[]>([]);
  const [loadingData, setLoadingData] = useState(false);
  const [accessDenied, setAccessDenied] = useState(false);
  const [adminError, setAdminError] = useState<string | null>(null);
  const [authActionLoading, setAuthActionLoading] = useState(false);

  // Order filters
  const [statusFilter, setStatusFilter] = useState<'All' | OrderStatus>('All');
  const [orderSearch, setOrderSearch] = useState('');
  const [updatingOrderId, setUpdatingOrderId] = useState<string | null>(null);

  // Product modal & delete confirmation
  const [productModalOpen, setProductModalOpen] = useState(false);
  const [editingIsNew, setEditingIsNew] = useState(true);
  const [productForm, setProductForm] = useState<ProductFormState>(EMPTY_PRODUCT_FORM);
  const [savingProduct, setSavingProduct] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [seedingCatalog, setSeedingCatalog] = useState(false);

  // Settings form
  const [whatsappInput, setWhatsappInput] = useState(settings.whatsappNumber);
  const [savingSettings, setSavingSettings] = useState(false);
  const [settingsSavedMsg, setSettingsSavedMsg] = useState<string | null>(null);

  useEffect(() => {
    setWhatsappInput(settings.whatsappNumber);
  }, [settings.whatsappNumber]);

  const loadAdminData = useCallback(async () => {
    if (!user) return;
    setLoadingData(true);
    setAdminError(null);
    setAccessDenied(false);
    try {
      const [loadedOrders, loadedInquiries] = await Promise.all([
        fetchOrders(),
        fetchInquiries(),
      ]);
      setOrders(loadedOrders);
      setInquiries(loadedInquiries);
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      if (msg.toLowerCase().includes('permission') || msg.toLowerCase().includes('insufficient')) {
        setAccessDenied(true);
      } else {
        setAdminError('Unable to load admin records. Please try refreshing.');
      }
    } finally {
      setLoadingData(false);
    }
  }, [user]);

  useEffect(() => {
    if (authReady && user) {
      void loadAdminData();
    } else if (authReady && !user) {
      setOrders([]);
      setInquiries([]);
      setAccessDenied(false);
    }
  }, [authReady, user, loadAdminData]);

  const handleSignIn = async () => {
    setAuthActionLoading(true);
    setAdminError(null);
    try {
      await signInWithGoogle();
    } catch (err) {
      console.error('Google sign-in failed:', err);
      setAdminError('Sign-in was cancelled or blocked. Please try again.');
    } finally {
      setAuthActionLoading(false);
    }
  };

  const handleStatusChange = async (orderId: string, nextStatus: OrderStatus) => {
    setUpdatingOrderId(orderId);
    try {
      await updateOrderStatus(orderId, nextStatus);
      setOrders((prev) =>
        prev.map((o) => (o.id === orderId ? { ...o, status: nextStatus } : o))
      );
    } catch (err) {
      console.error('Failed to update order status:', err);
      setAdminError('Could not update order status. Please check permissions.');
    } finally {
      setUpdatingOrderId(null);
    }
  };

  const handleSeedCatalog = async () => {
    setSeedingCatalog(true);
    setAdminError(null);
    try {
      await seedDefaultProducts();
      await refreshProducts();
    } catch (err) {
      console.error('Catalog initialization failed:', err);
      setAdminError('Could not initialize default catalog in Firestore.');
    } finally {
      setSeedingCatalog(false);
    }
  };

  const openNewProductModal = () => {
    setEditingIsNew(true);
    setProductForm({
      ...EMPTY_PRODUCT_FORM,
      sortOrder: String(products.length + 1),
    });
    setProductModalOpen(true);
  };

  const openEditProductModal = (product: Product) => {
    setEditingIsNew(false);
    setProductForm({
      id: product.id,
      name: product.name,
      price: String(product.price),
      category: product.category,
      occasion: product.occasion,
      prepTime: product.prepTime,
      imageUrl: product.imageUrl,
      description: product.description,
      includesText: product.includes.join('\n'),
      featured: product.featured,
      inStock: product.inStock,
      sortOrder: String(product.sortOrder),
    });
    setProductModalOpen(true);
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProduct(true);
    setAdminError(null);
    try {
      const parsedPrice = Number(productForm.price);
      if (!productForm.name.trim() || Number.isNaN(parsedPrice) || parsedPrice <= 0) {
        setAdminError('Product name and a positive price are required.');
        setSavingProduct(false);
        return;
      }

      await saveProduct(
        {
          id: productForm.id,
          name: productForm.name,
          price: parsedPrice,
          category: productForm.category || 'Gifts',
          occasion: productForm.occasion || 'Special Moments',
          prepTime: productForm.prepTime || 'Made after order',
          imageUrl: productForm.imageUrl || DEFAULT_PRODUCTS[0].imageUrl,
          description: productForm.description,
          includes: productForm.includesText
            .split('\n')
            .map((s) => s.trim())
            .filter(Boolean),
          featured: productForm.featured,
          inStock: productForm.inStock,
          sortOrder: Number(productForm.sortOrder) || 10,
        },
        editingIsNew
      );
      await refreshProducts();
      setProductModalOpen(false);
    } catch (err) {
      console.error('Failed to save product:', err);
      setAdminError('Could not save product to Firestore.');
    } finally {
      setSavingProduct(false);
    }
  };

  const handleDeleteProduct = async (productId: string) => {
    try {
      await removeProduct(productId);
      setConfirmDeleteId(null);
      await refreshProducts();
    } catch (err) {
      console.error('Failed to delete product:', err);
      setAdminError('Could not delete product from Firestore.');
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingSettings(true);
    setSettingsSavedMsg(null);
    try {
      await savePublicSettings({
        whatsappNumber: whatsappInput,
        confirmedCampaignCount: confirmedCount,
      });
      await refreshSettings();
      setSettingsSavedMsg('Storefront settings saved.');
    } catch (err) {
      console.error('Failed to save settings:', err);
      setAdminError('Could not save storefront settings.');
    } finally {
      setSavingSettings(false);
    }
  };

  const filteredOrders = useMemo(() => {
    const q = orderSearch.trim().toLowerCase();
    return orders.filter((order) => {
      const matchesStatus = statusFilter === 'All' || order.status === statusFilter;
      const matchesSearch =
        !q ||
        order.orderReference.toLowerCase().includes(q) ||
        order.fullName.toLowerCase().includes(q) ||
        order.phone.toLowerCase().includes(q);
      return matchesStatus && matchesSearch;
    });
  }, [orders, statusFilter, orderSearch]);

  const confirmedCount = useMemo(
    () =>
      orders.filter((o) =>
        [
          OrderStatus.CONFIRMED,
          OrderStatus.PREPARING,
          OrderStatus.OUT_FOR_DELIVERY,
          OrderStatus.DELIVERED,
        ].includes(o.status)
      ).length,
    [orders]
  );

  const pendingCount = useMemo(
    () => orders.filter((o) => o.status === OrderStatus.PENDING).length,
    [orders]
  );

  if (!authReady) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center text-sm text-[#665C5E]">
        Checking authentication...
      </div>
    );
  }

  if (!user) {
    return (
      <div className="max-w-md mx-auto px-4 py-16 sm:py-24">
        <div className="bg-white rounded-2xl border border-[#C58B8A]/25 p-8 text-center shadow-xs space-y-5">
          <div className="w-12 h-12 rounded-full bg-[#F8DCE5]/70 flex items-center justify-center mx-auto">
            <Lock className="w-5 h-5 text-[#A66D6C]" />
          </div>
          <div>
            <h1 className="font-display text-2xl font-semibold text-[#333333]">
              MAYARA Admin Dashboard
            </h1>
            <p className="mt-2 text-sm text-[#665C5E] leading-relaxed">
              Sign in with your authorized Google account to manage products, customer
              orders, and storefront settings.
            </p>
          </div>
          {adminError && (
            <p className="text-xs text-red-700 bg-red-50 rounded-lg p-3">{adminError}</p>
          )}
          <button
            type="button"
            disabled={authActionLoading}
            onClick={() => void handleSignIn()}
            className="w-full py-3 px-5 rounded-xl bg-[#C58B8A] text-white text-sm font-semibold hover:bg-[#A66D6C] transition-colors disabled:opacity-50 cursor-pointer"
          >
            {authActionLoading ? 'Signing in...' : 'Sign in with Google'}
          </button>
        </div>
      </div>
    );
  }

  if (accessDenied) {
    return (
      <div className="max-w-lg mx-auto px-4 py-16 sm:py-24">
        <div className="bg-white rounded-2xl border border-[#C58B8A]/25 p-8 text-center space-y-5">
          <div className="w-12 h-12 rounded-full bg-red-50 flex items-center justify-center mx-auto">
            <Lock className="w-5 h-5 text-red-700" />
          </div>
          <div>
            <h1 className="font-display text-2xl font-semibold text-[#333333]">
              Admin Access Restricted
            </h1>
            <p className="mt-2 text-sm text-[#665C5E] leading-relaxed">
              Signed in as <strong>{user.email}</strong>. This account does not have
              administrator permissions in Firestore security rules.
            </p>
          </div>
          <button
            type="button"
            onClick={() => void signOutUser()}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-[#C58B8A]/35 text-sm font-medium text-[#333333] hover:bg-[#FFF9F3] cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 sm:py-14 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#C58B8A]/20 pb-6">
        <div>
          <p className="text-xs font-medium text-[#A66D6C]">
            Authenticated as {user.email}
          </p>
          <h1 className="font-display text-3xl font-semibold text-[#333333] mt-1">
            MAYARA Admin Dashboard
          </h1>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => {
              void loadAdminData();
              void refreshProducts();
            }}
            disabled={loadingData}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-[#C58B8A]/30 bg-white text-xs font-semibold text-[#333333] hover:bg-[#FFF9F3] cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loadingData ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
          <button
            type="button"
            onClick={() => void signOutUser()}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-[#C58B8A]/30 bg-white text-xs font-semibold text-[#333333] hover:bg-[#F8DCE5]/40 cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>

      {adminError && (
        <div
          role="alert"
          className="rounded-xl bg-red-50 border border-red-200 p-4 text-sm text-red-900 flex items-center justify-between"
        >
          <span>{adminError}</span>
          <button
            type="button"
            onClick={() => setAdminError(null)}
            className="p-1 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Real KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-[#C58B8A]/15 p-5">
          <span className="text-xs text-[#665C5E] block">Total Orders</span>
          <span className="text-2xl font-semibold text-[#333333] tabular-nums mt-1 block">
            {orders.length}
          </span>
        </div>
        <div className="bg-white rounded-2xl border border-[#C58B8A]/15 p-5">
          <span className="text-xs text-[#665C5E] block">Pending Confirmation</span>
          <span className="text-2xl font-semibold text-[#A66D6C] tabular-nums mt-1 block">
            {pendingCount}
          </span>
        </div>
        <div className="bg-white rounded-2xl border border-[#C58B8A]/15 p-5">
          <span className="text-xs text-[#665C5E] block">
            Free Card Campaign (Confirmed)
          </span>
          <span className="text-2xl font-semibold text-[#333333] tabular-nums mt-1 block">
            {confirmedCount} / {CAMPAIGN_LIMIT}
          </span>
        </div>
        <div className="bg-white rounded-2xl border border-[#C58B8A]/15 p-5">
          <span className="text-xs text-[#665C5E] block">Catalog Products</span>
          <span className="text-2xl font-semibold text-[#333333] tabular-nums mt-1 block">
            {products.length}
          </span>
        </div>
      </div>

      {/* Admin Tabs */}
      <div className="flex flex-wrap items-center gap-2 border-b border-[#C58B8A]/15 pb-3">
        <button
          type="button"
          onClick={() => setActiveTab('orders')}
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-colors cursor-pointer ${
            activeTab === 'orders'
              ? 'bg-[#C58B8A] text-white'
              : 'bg-white text-[#665C5E] hover:text-[#333333]'
          }`}
        >
          <ShoppingCart className="w-4 h-4" />
          <span>Orders ({orders.length})</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('products')}
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-colors cursor-pointer ${
            activeTab === 'products'
              ? 'bg-[#C58B8A] text-white'
              : 'bg-white text-[#665C5E] hover:text-[#333333]'
          }`}
        >
          <Package className="w-4 h-4" />
          <span>Products ({products.length})</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('inquiries')}
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-colors cursor-pointer ${
            activeTab === 'inquiries'
              ? 'bg-[#C58B8A] text-white'
              : 'bg-white text-[#665C5E] hover:text-[#333333]'
          }`}
        >
          <Settings className="w-4 h-4" />
          <span>Inquiries &amp; Settings ({inquiries.length})</span>
        </button>
      </div>

      {/* TAB 1: ORDERS */}
      {activeTab === 'orders' && (
        <section className="space-y-5">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-1.5">
              {(['All', ...ORDER_STATUS_LIST] as const).map((status) => (
                <button
                  key={status}
                  type="button"
                  onClick={() => setStatusFilter(status)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                    statusFilter === status
                      ? 'bg-[#333333] text-white'
                      : 'bg-white border border-[#C58B8A]/20 text-[#665C5E] hover:text-[#333333]'
                  }`}
                >
                  {status}
                </button>
              ))}
            </div>

            <input
              type="search"
              value={orderSearch}
              onChange={(e) => setOrderSearch(e.target.value)}
              placeholder="Search ref, customer name, or phone..."
              className="w-full md:w-72 rounded-xl border border-[#C58B8A]/25 bg-white px-4 py-2 text-sm text-[#333333] focus:outline-none focus:border-[#C58B8A]"
            />
          </div>

          {loadingData ? (
            <div className="bg-white rounded-2xl border border-[#C58B8A]/15 p-10 text-center text-sm text-[#665C5E]">
              Loading orders...
            </div>
          ) : filteredOrders.length === 0 ? (
            <div className="bg-white rounded-2xl border border-[#C58B8A]/15 p-10 text-center">
              <p className="font-display text-lg font-semibold text-[#333333] mb-1">
                No orders found
              </p>
              <p className="text-sm text-[#665C5E]">
                Customer pre-orders submitted from the storefront will appear here.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredOrders.map((order) => (
                <div
                  key={order.id}
                  className="bg-white rounded-2xl border border-[#C58B8A]/20 p-5 sm:p-6 space-y-4"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#C58B8A]/15 pb-4">
                    <div>
                      <div className="flex flex-wrap items-center gap-3">
                        <span className="font-mono text-sm font-bold text-[#333333] tabular-nums">
                          {order.orderReference}
                        </span>
                        <span className="text-xs text-[#665C5E]">
                          {order.createdAt
                            ? new Date(order.createdAt).toLocaleString()
                            : 'Just now'}
                        </span>
                      </div>
                      <h3 className="font-display text-xl font-semibold text-[#333333] mt-1">
                        {order.fullName} ·{' '}
                        <span className="font-sans text-sm font-medium text-[#665C5E] tabular-nums">
                          {order.phone}
                        </span>
                      </h3>
                    </div>

                    <div className="flex items-center gap-3">
                      <label htmlFor={`status-${order.id}`} className="sr-only">
                        Order status
                      </label>
                      <select
                        id={`status-${order.id}`}
                        value={order.status}
                        disabled={updatingOrderId === order.id}
                        onChange={(e) =>
                          void handleStatusChange(order.id, e.target.value as OrderStatus)
                        }
                        className="rounded-xl border border-[#C58B8A]/35 bg-[#FFF9F3] px-3.5 py-2 text-xs font-semibold text-[#333333] focus:outline-none focus:border-[#C58B8A]"
                      >
                        {ORDER_STATUS_LIST.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                    <div>
                      <p className="text-xs font-semibold text-[#665C5E] mb-1">
                        Items Ordered
                      </p>
                      <ul className="space-y-1 text-[#333333]">
                        {order.items.map((item, idx) => (
                          <li key={`${item.productId}-${idx}`}>
                            {item.productName} × {item.quantity} (
                            <span className="tabular-nums">
                              {formatBDT(item.unitPrice * item.quantity)}
                            </span>
                            )
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div>
                      <p className="text-xs font-semibold text-[#665C5E] mb-1">
                        Delivery Details
                      </p>
                      <p className="text-[#333333]">{order.deliveryAddress}</p>
                      <p className="text-xs text-[#665C5E] mt-1">
                        {DELIVERY_ZONES[order.deliveryZone]?.label ?? order.deliveryZone} (
                        {formatBDT(order.deliveryCharge)})
                      </p>
                    </div>

                    <div>
                      <p className="text-xs font-semibold text-[#665C5E] mb-1">
                        Pricing &amp; Card Note
                      </p>
                      <p className="text-[#333333] tabular-nums">
                        Subtotal {formatBDT(order.subtotal)} + Delivery{' '}
                        {formatBDT(order.deliveryCharge)} ={' '}
                        <strong>{formatBDT(order.totalAmount)}</strong>
                      </p>
                      {order.personalizedMessage && (
                        <p className="text-xs text-[#665C5E] mt-1.5">
                          Message: “{order.personalizedMessage}”
                        </p>
                      )}
                      {order.additionalInstructions && (
                        <p className="text-xs text-[#665C5E] mt-1">
                          Instructions: {order.additionalInstructions}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* TAB 2: PRODUCTS */}
      {activeTab === 'products' && (
        <section className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="font-display text-2xl font-semibold text-[#333333]">
                Product Management
              </h2>
              <p className="text-xs text-[#665C5E] mt-0.5">
                {productsFromDb
                  ? 'Connected to Firestore live catalog.'
                  : 'Currently showing canonical default catalog. Initialize Firestore to edit or delete defaults.'}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {!productsFromDb && (
                <button
                  type="button"
                  disabled={seedingCatalog}
                  onClick={() => void handleSeedCatalog()}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-[#C58B8A] bg-white text-xs font-semibold text-[#333333] hover:bg-[#F8DCE5]/40 cursor-pointer"
                >
                  <Database className="w-4 h-4 text-[#C58B8A]" />
                  <span>
                    {seedingCatalog ? 'Initializing...' : 'Initialize Catalog in Database'}
                  </span>
                </button>
              )}

              <button
                type="button"
                onClick={openNewProductModal}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#C58B8A] text-white text-xs font-semibold hover:bg-[#A66D6C] transition-colors cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Add Product</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {products.map((product) => (
              <div
                key={product.id}
                className="bg-white rounded-2xl border border-[#C58B8A]/20 overflow-hidden flex flex-col"
              >
                <div className="aspect-[4/3] bg-[#FFF9F3]">
                  <ResilientImage
                    src={product.imageUrl}
                    alt={product.name}
                    fallbackTitle={product.name}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                  <div>
                    <div className="flex items-center justify-between gap-2 text-xs text-[#665C5E] mb-1">
                      <span>{product.category}</span>
                      <span className="tabular-nums font-semibold text-[#333333]">
                        {formatBDT(product.price)}
                      </span>
                    </div>
                    <h3 className="font-display text-lg font-semibold text-[#333333]">
                      {product.name}
                    </h3>
                    <p className="text-xs text-[#665C5E] mt-1 line-clamp-2">
                      {product.description}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-[#C58B8A]/15 flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => openEditProductModal(product)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#C58B8A]/30 text-xs font-medium text-[#333333] hover:bg-[#FFF9F3] cursor-pointer"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      <span>Edit</span>
                    </button>

                    {confirmDeleteId === product.id ? (
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => void handleDeleteProduct(product.id)}
                          className="px-2.5 py-1.5 rounded-lg bg-red-600 text-white text-xs font-medium cursor-pointer"
                        >
                          Confirm
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="px-2 py-1.5 rounded-lg text-xs text-[#665C5E] cursor-pointer"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(product.id)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-red-700 hover:bg-red-50 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Delete</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* TAB 3: INQUIRIES & SETTINGS */}
      {activeTab === 'inquiries' && (
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-7 space-y-4">
            <h2 className="font-display text-2xl font-semibold text-[#333333]">
              Customer Inquiries
            </h2>
            {inquiries.length === 0 ? (
              <div className="bg-white rounded-2xl border border-[#C58B8A]/15 p-8 text-center text-sm text-[#665C5E]">
                <Inbox className="w-6 h-6 text-[#C58B8A] mx-auto mb-2" />
                No contact inquiries yet.
              </div>
            ) : (
              inquiries.map((inq) => (
                <div
                  key={inq.id}
                  className="bg-white rounded-2xl border border-[#C58B8A]/20 p-5 space-y-2"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <h3 className="font-semibold text-sm text-[#333333]">
                        {inq.subject}
                      </h3>
                      <p className="text-xs text-[#665C5E]">
                        {inq.fullName} · {inq.phone}
                        {inq.email ? ` · ${inq.email}` : ''}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={async () => {
                        const next =
                          inq.status === InquiryStatus.NEW
                            ? InquiryStatus.REVIEWED
                            : InquiryStatus.NEW;
                        await updateInquiryStatus(inq.id, next);
                        setInquiries((prev) =>
                          prev.map((item) =>
                            item.id === inq.id ? { ...item, status: next } : item
                          )
                        );
                      }}
                      className={`px-3 py-1 rounded-lg text-xs font-medium cursor-pointer ${
                        inq.status === InquiryStatus.NEW
                          ? 'bg-[#F8DCE5] text-[#333333]'
                          : 'bg-[#E9E2F5] text-[#665C5E]'
                      }`}
                    >
                      {inq.status}
                    </button>
                  </div>
                  <p className="text-sm text-[#333333] leading-relaxed">{inq.message}</p>
                </div>
              ))
            )}
          </div>

          <div className="lg:col-span-5 bg-white rounded-2xl border border-[#C58B8A]/20 p-6 space-y-4">
            <h2 className="font-display text-2xl font-semibold text-[#333333]">
              Storefront Settings
            </h2>
            <form onSubmit={handleSaveSettings} className="space-y-4">
              <div>
                <label
                  htmlFor="settings-wa"
                  className="block text-xs font-semibold text-[#333333] mb-1.5"
                >
                  WhatsApp Business Number (International format, digits only)
                </label>
                <input
                  id="settings-wa"
                  type="text"
                  maxLength={25}
                  value={whatsappInput}
                  onChange={(e) => setWhatsappInput(e.target.value)}
                  placeholder="8801XXXXXXXXX"
                  className="w-full rounded-xl border border-[#C58B8A]/30 bg-[#FFF9F3]/50 px-4 py-2.5 text-sm font-mono text-[#333333] focus:bg-white focus:outline-none focus:border-[#C58B8A]"
                />
                <p className="text-[11px] text-[#665C5E] mt-1">
                  Used by the floating WhatsApp button across every page. Replace the
                  placeholder with your official Bangladesh number (e.g. 88017...).
                </p>
              </div>

              {settingsSavedMsg && (
                <p className="text-xs font-medium text-emerald-800 flex items-center gap-1.5">
                  <Check className="w-3.5 h-3.5" />
                  <span>{settingsSavedMsg}</span>
                </p>
              )}

              <button
                type="submit"
                disabled={savingSettings}
                className="px-5 py-2.5 rounded-xl bg-[#C58B8A] text-white text-sm font-semibold hover:bg-[#A66D6C] transition-colors disabled:opacity-50 cursor-pointer"
              >
                {savingSettings ? 'Saving...' : 'Save Settings'}
              </button>
            </form>
          </div>
        </section>
      )}

      {/* Product Add/Edit Modal */}
      {productModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-[#333333]/45 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto"
        >
          <div className="bg-[#FFF9F3] w-full max-w-lg rounded-2xl border border-[#C58B8A]/25 shadow-xl overflow-hidden my-8">
            <div className="px-6 py-4 bg-white border-b border-[#C58B8A]/15 flex items-center justify-between">
              <h2 className="font-display text-xl font-semibold text-[#333333]">
                {editingIsNew ? 'Add New Product' : 'Edit Product'}
              </h2>
              <button
                type="button"
                onClick={() => setProductModalOpen(false)}
                className="p-1.5 rounded-lg text-[#665C5E] hover:text-[#333333] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveProduct} className="p-6 space-y-4 max-h-[80vh] overflow-y-auto">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#333333] mb-1">
                    Product Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={productForm.name}
                    onChange={(e) =>
                      setProductForm((f) => ({ ...f, name: e.target.value }))
                    }
                    className="w-full rounded-xl border border-[#C58B8A]/30 bg-white px-3.5 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#333333] mb-1">
                    Price (BDT ৳) *
                  </label>
                  <input
                    type="number"
                    min={1}
                    required
                    value={productForm.price}
                    onChange={(e) =>
                      setProductForm((f) => ({ ...f, price: e.target.value }))
                    }
                    className="w-full rounded-xl border border-[#C58B8A]/30 bg-white px-3.5 py-2 text-sm tabular-nums"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#333333] mb-1">
                    Category
                  </label>
                  <input
                    type="text"
                    required
                    value={productForm.category}
                    onChange={(e) =>
                      setProductForm((f) => ({ ...f, category: e.target.value }))
                    }
                    className="w-full rounded-xl border border-[#C58B8A]/30 bg-white px-3.5 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#333333] mb-1">
                    Occasions
                  </label>
                  <input
                    type="text"
                    required
                    value={productForm.occasion}
                    onChange={(e) =>
                      setProductForm((f) => ({ ...f, occasion: e.target.value }))
                    }
                    className="w-full rounded-xl border border-[#C58B8A]/30 bg-white px-3.5 py-2 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#333333] mb-1">
                  Image URL
                </label>
                <input
                  type="text"
                  required
                  value={productForm.imageUrl}
                  onChange={(e) =>
                    setProductForm((f) => ({ ...f, imageUrl: e.target.value }))
                  }
                  className="w-full rounded-xl border border-[#C58B8A]/30 bg-white px-3.5 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#333333] mb-1">
                  Description *
                </label>
                <textarea
                  rows={3}
                  required
                  value={productForm.description}
                  onChange={(e) =>
                    setProductForm((f) => ({ ...f, description: e.target.value }))
                  }
                  className="w-full rounded-xl border border-[#C58B8A]/30 bg-white px-3.5 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#333333] mb-1">
                  What&apos;s Included (one item per line)
                </label>
                <textarea
                  rows={3}
                  value={productForm.includesText}
                  onChange={(e) =>
                    setProductForm((f) => ({ ...f, includesText: e.target.value }))
                  }
                  className="w-full rounded-xl border border-[#C58B8A]/30 bg-white px-3.5 py-2 text-sm"
                />
              </div>

              <div className="flex flex-wrap items-center gap-6 pt-1">
                <label className="inline-flex items-center gap-2 text-xs font-medium text-[#333333] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={productForm.featured}
                    onChange={(e) =>
                      setProductForm((f) => ({ ...f, featured: e.target.checked }))
                    }
                  />
                  <span>Featured on Homepage</span>
                </label>

                <label className="inline-flex items-center gap-2 text-xs font-medium text-[#333333] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={productForm.inStock}
                    onChange={(e) =>
                      setProductForm((f) => ({ ...f, inStock: e.target.checked }))
                    }
                  />
                  <span>Accepting Pre-Orders</span>
                </label>
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-[#C58B8A]/15">
                <button
                  type="button"
                  onClick={() => setProductModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-[#C58B8A]/30 text-xs font-medium text-[#333333] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingProduct}
                  className="px-5 py-2 rounded-xl bg-[#C58B8A] text-white text-xs font-semibold hover:bg-[#A66D6C] disabled:opacity-50 cursor-pointer"
                >
                  {savingProduct ? 'Saving...' : 'Save Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

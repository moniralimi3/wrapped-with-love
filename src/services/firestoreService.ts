import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
} from 'firebase/firestore';
import {
  DEFAULT_WHATSAPP_PLACEHOLDER,
  DELIVERY_ZONES,
  VALIDATION_RULES,
} from '../config/storeConfig';
import { DEFAULT_PRODUCTS } from '../data/defaultProducts';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import {
  DeliveryZone,
  Inquiry,
  InquiryStatus,
  Order,
  OrderLineItem,
  OrderStatus,
  Product,
  StoreSettings,
} from '../types/mayara';

function formatTimestamp(val: unknown): string | undefined {
  if (val instanceof Timestamp) {
    return val.toDate().toISOString();
  }
  return undefined;
}

function sanitizeId(raw: string): string {
  const cleaned = raw
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 64);
  return cleaned || `item-${Date.now()}`;
}

export function generateOrderReference(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let suffix = '';
  for (let i = 0; i < 6; i += 1) {
    suffix += chars[Math.floor(Math.random() * chars.length)];
  }
  return `MYR-${suffix}`;
}

export async function fetchProducts(): Promise<{
  products: Product[];
  fromDatabase: boolean;
}> {
  const path = 'products';
  try {
    const q = query(collection(db, path), orderBy('sortOrder', 'asc'), limit(50));
    const snapshot = await getDocs(q);
    if (snapshot.empty) {
      return { products: DEFAULT_PRODUCTS, fromDatabase: false };
    }
    const products: Product[] = snapshot.docs.map((docSnap) => {
      const d = docSnap.data();
      return {
        id: docSnap.id,
        name: String(d.name ?? ''),
        price: Number(d.price ?? 0),
        description: String(d.description ?? ''),
        category: String(d.category ?? 'Gifts'),
        occasion: String(d.occasion ?? 'Special Moments'),
        imageUrl: String(d.imageUrl ?? ''),
        featured: Boolean(d.featured),
        inStock: d.inStock !== false,
        prepTime: String(d.prepTime ?? 'Made after order'),
        includes: Array.isArray(d.includes) ? d.includes.map(String) : [],
        sortOrder: Number(d.sortOrder ?? 99),
        isDefaultFallback: false,
        createdAt: formatTimestamp(d.createdAt),
        updatedAt: formatTimestamp(d.updatedAt),
      };
    });
    return { products, fromDatabase: true };
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function seedDefaultProducts(): Promise<void> {
  const path = 'products';
  try {
    for (const product of DEFAULT_PRODUCTS) {
      await setDoc(doc(db, path, product.id), {
        name: product.name.slice(0, VALIDATION_RULES.MAX_PRODUCT_NAME_LENGTH),
        price: product.price,
        description: product.description.slice(0, VALIDATION_RULES.MAX_PRODUCT_DESC_LENGTH),
        category: product.category.slice(0, 60),
        occasion: product.occasion.slice(0, 80),
        imageUrl: product.imageUrl.slice(0, 500),
        featured: product.featured,
        inStock: product.inStock,
        prepTime: product.prepTime.slice(0, 80),
        includes: product.includes.slice(0, 12).map((item) => item.slice(0, 120)),
        sortOrder: product.sortOrder,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function saveProduct(
  productData: Omit<Product, 'createdAt' | 'updatedAt' | 'isDefaultFallback'>,
  isNew: boolean
): Promise<string> {
  const id = isNew ? sanitizeId(productData.id || productData.name) : productData.id;
  const path = `products/${id}`;
  const payload = {
    name: productData.name.trim().slice(0, VALIDATION_RULES.MAX_PRODUCT_NAME_LENGTH),
    price: Math.max(1, Number(productData.price)),
    description: productData.description
      .trim()
      .slice(0, VALIDATION_RULES.MAX_PRODUCT_DESC_LENGTH),
    category: productData.category.trim().slice(0, 60),
    occasion: productData.occasion.trim().slice(0, 80),
    imageUrl: productData.imageUrl.trim().slice(0, 500),
    featured: Boolean(productData.featured),
    inStock: Boolean(productData.inStock),
    prepTime: productData.prepTime.trim().slice(0, 80),
    includes: productData.includes
      .map((s) => s.trim().slice(0, 120))
      .filter(Boolean)
      .slice(0, 12),
    sortOrder: Number(productData.sortOrder) || 10,
    updatedAt: serverTimestamp(),
  };

  try {
    if (isNew) {
      await setDoc(doc(db, 'products', id), {
        ...payload,
        createdAt: serverTimestamp(),
      });
    } else {
      const existingSnap = await getDoc(doc(db, 'products', id));
      if (!existingSnap.exists()) {
        await setDoc(doc(db, 'products', id), {
          ...payload,
          createdAt: serverTimestamp(),
        });
      } else {
        await updateDoc(doc(db, 'products', id), payload);
      }
    }
    return id;
  } catch (error) {
    handleFirestoreError(error, isNew ? OperationType.CREATE : OperationType.UPDATE, path);
  }
}

export async function removeProduct(productId: string): Promise<void> {
  const path = `products/${productId}`;
  try {
    await deleteDoc(doc(db, 'products', productId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export interface CreateOrderInput {
  fullName: string;
  phone: string;
  deliveryAddress: string;
  deliveryZone: DeliveryZone;
  items: OrderLineItem[];
  personalizedMessage: string;
  additionalInstructions: string;
}

export async function createOrder(input: CreateOrderInput): Promise<{
  orderId: string;
  orderReference: string;
  subtotal: number;
  deliveryCharge: number;
  totalAmount: number;
}> {
  const orderId = `ord-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  const orderReference = generateOrderReference();
  const path = `orders/${orderId}`;

  const boundedItems = input.items.slice(0, 20).map((item) => ({
    productId: item.productId.slice(0, 128),
    productName: item.productName.trim().slice(0, VALIDATION_RULES.MAX_PRODUCT_NAME_LENGTH),
    unitPrice: Number(item.unitPrice),
    quantity: Math.max(1, Math.min(100, Math.round(item.quantity))),
    ...(item.personalizedMessage
      ? { personalizedMessage: item.personalizedMessage.trim().slice(0, 300) }
      : {}),
  }));

  const subtotal = boundedItems.reduce(
    (sum, item) => sum + item.unitPrice * item.quantity,
    0
  );
  const totalQuantity = boundedItems.reduce((sum, item) => sum + item.quantity, 0);
  const deliveryCharge = DELIVERY_ZONES[input.deliveryZone].charge;
  const totalAmount = subtotal + deliveryCharge;
  const primaryProductName =
    boundedItems.length === 1
      ? boundedItems[0].productName
      : `${boundedItems[0].productName} (+${boundedItems.length - 1} more)`;

  try {
    await setDoc(doc(db, 'orders', orderId), {
      orderReference,
      fullName: input.fullName.trim().slice(0, VALIDATION_RULES.MAX_NAME_LENGTH),
      phone: input.phone.trim().replace(/[\s-]/g, '').slice(0, 15),
      deliveryAddress: input.deliveryAddress
        .trim()
        .slice(0, VALIDATION_RULES.MAX_ADDRESS_LENGTH),
      deliveryZone: input.deliveryZone,
      deliveryCharge,
      items: boundedItems,
      primaryProductName: primaryProductName.slice(0, 120),
      totalQuantity,
      subtotal,
      totalAmount,
      personalizedMessage: input.personalizedMessage
        .trim()
        .slice(0, VALIDATION_RULES.MAX_MESSAGE_LENGTH),
      additionalInstructions: input.additionalInstructions
        .trim()
        .slice(0, VALIDATION_RULES.MAX_INSTRUCTIONS_LENGTH),
      freeCardEligible: true,
      status: OrderStatus.PENDING,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    return {
      orderId,
      orderReference,
      subtotal,
      deliveryCharge,
      totalAmount,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function fetchOrders(): Promise<Order[]> {
  const path = 'orders';
  try {
    const q = query(collection(db, path), orderBy('createdAt', 'desc'), limit(100));
    const snapshot = await getDocs(q);
    return snapshot.docs.map((docSnap) => {
      const d = docSnap.data();
      return {
        id: docSnap.id,
        orderReference: String(d.orderReference ?? ''),
        fullName: String(d.fullName ?? ''),
        phone: String(d.phone ?? ''),
        deliveryAddress: String(d.deliveryAddress ?? ''),
        deliveryZone: (d.deliveryZone as DeliveryZone) ?? DeliveryZone.INSIDE_DHAKA,
        deliveryCharge: Number(d.deliveryCharge ?? 0),
        items: Array.isArray(d.items) ? (d.items as OrderLineItem[]) : [],
        primaryProductName: String(d.primaryProductName ?? ''),
        totalQuantity: Number(d.totalQuantity ?? 1),
        subtotal: Number(d.subtotal ?? 0),
        totalAmount: Number(d.totalAmount ?? 0),
        personalizedMessage: String(d.personalizedMessage ?? ''),
        additionalInstructions: String(d.additionalInstructions ?? ''),
        freeCardEligible: Boolean(d.freeCardEligible),
        status: (d.status as OrderStatus) ?? OrderStatus.PENDING,
        createdAt: formatTimestamp(d.createdAt),
        updatedAt: formatTimestamp(d.updatedAt),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function updateOrderStatus(
  orderId: string,
  status: OrderStatus
): Promise<void> {
  const path = `orders/${orderId}`;
  try {
    await updateDoc(doc(db, 'orders', orderId), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function createInquiry(input: {
  fullName: string;
  phone: string;
  email: string;
  subject: string;
  message: string;
}): Promise<string> {
  const inquiryId = `inq-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
  const path = `inquiries/${inquiryId}`;
  try {
    await setDoc(doc(db, 'inquiries', inquiryId), {
      fullName: input.fullName.trim().slice(0, VALIDATION_RULES.MAX_NAME_LENGTH),
      phone: input.phone.trim().slice(0, 25),
      email: input.email.trim().slice(0, 150),
      subject: input.subject.trim().slice(0, VALIDATION_RULES.MAX_SUBJECT_LENGTH),
      message: input.message.trim().slice(0, VALIDATION_RULES.MAX_INQUIRY_MESSAGE_LENGTH),
      status: InquiryStatus.NEW,
      createdAt: serverTimestamp(),
    });
    return inquiryId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function fetchInquiries(): Promise<Inquiry[]> {
  const path = 'inquiries';
  try {
    const q = query(collection(db, path), orderBy('createdAt', 'desc'), limit(50));
    const snapshot = await getDocs(q);
    return snapshot.docs.map((docSnap) => {
      const d = docSnap.data();
      return {
        id: docSnap.id,
        fullName: String(d.fullName ?? ''),
        phone: String(d.phone ?? ''),
        email: String(d.email ?? ''),
        subject: String(d.subject ?? ''),
        message: String(d.message ?? ''),
        status: (d.status as InquiryStatus) ?? InquiryStatus.NEW,
        createdAt: formatTimestamp(d.createdAt),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function updateInquiryStatus(
  inquiryId: string,
  status: InquiryStatus
): Promise<void> {
  const path = `inquiries/${inquiryId}`;
  try {
    await updateDoc(doc(db, 'inquiries', inquiryId), { status });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function fetchPublicSettings(): Promise<StoreSettings> {
  const path = 'settings/public';
  try {
    const snap = await getDoc(doc(db, 'settings', 'public'));
    if (!snap.exists()) {
      return {
        whatsappNumber: DEFAULT_WHATSAPP_PLACEHOLDER,
        confirmedCampaignCount: 0,
      };
    }
    const d = snap.data();
    return {
      whatsappNumber: String(d.whatsappNumber || DEFAULT_WHATSAPP_PLACEHOLDER),
      confirmedCampaignCount: Number(d.confirmedCampaignCount ?? 0),
      updatedAt: formatTimestamp(d.updatedAt),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function savePublicSettings(settings: {
  whatsappNumber: string;
  confirmedCampaignCount: number;
}): Promise<void> {
  const path = 'settings/public';
  try {
    await setDoc(doc(db, 'settings', 'public'), {
      whatsappNumber: settings.whatsappNumber.trim().slice(0, 25) || DEFAULT_WHATSAPP_PLACEHOLDER,
      confirmedCampaignCount: Math.max(0, Math.round(settings.confirmedCampaignCount)),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export enum OrderStatus {
  PENDING = 'Pending',
  CONFIRMED = 'Confirmed',
  PREPARING = 'Preparing',
  OUT_FOR_DELIVERY = 'Out for Delivery',
  DELIVERED = 'Delivered',
  CANCELLED = 'Cancelled',
}

export enum DeliveryZone {
  INSIDE_DHAKA = 'inside_dhaka',
  SUBURBAN_DHAKA = 'suburban_dhaka',
  OUTSIDE_DHAKA = 'outside_dhaka',
}

export enum InquiryStatus {
  NEW = 'New',
  REVIEWED = 'Reviewed',
}

export type AppPage =
  | 'home'
  | 'shop'
  | 'product'
  | 'cart'
  | 'order'
  | 'about'
  | 'contact'
  | 'admin';

export interface Product {
  id: string;
  name: string;
  price: number;
  description: string;
  category: string;
  occasion: string;
  imageUrl: string;
  featured: boolean;
  inStock: boolean;
  prepTime: string;
  includes: string[];
  sortOrder: number;
  isDefaultFallback?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface CartItem {
  productId: string;
  productName: string;
  unitPrice: number;
  imageUrl: string;
  quantity: number;
  personalizedMessage: string;
}

export interface OrderLineItem {
  productId: string;
  productName: string;
  unitPrice: number;
  quantity: number;
  personalizedMessage?: string;
}

export interface Order {
  id: string;
  orderReference: string;
  fullName: string;
  phone: string;
  deliveryAddress: string;
  deliveryZone: DeliveryZone;
  deliveryCharge: number;
  items: OrderLineItem[];
  primaryProductName: string;
  totalQuantity: number;
  subtotal: number;
  totalAmount: number;
  personalizedMessage: string;
  additionalInstructions: string;
  freeCardEligible: boolean;
  status: OrderStatus;
  createdAt?: string;
  updatedAt?: string;
}

export interface Inquiry {
  id: string;
  fullName: string;
  phone: string;
  email: string;
  subject: string;
  message: string;
  status: InquiryStatus;
  createdAt?: string;
}

export interface StoreSettings {
  whatsappNumber: string;
  confirmedCampaignCount: number;
  updatedAt?: string;
}

export interface WhatsAppPrefill {
  productName?: string;
  quantity?: number;
  personalizedMessage?: string;
}

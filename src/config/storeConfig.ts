import { DeliveryZone, OrderStatus } from '../types/mayara';

export const BRAND_NAME = 'MAYARA';
export const BRAND_TAGLINE = 'Make Every Moment Special.';
export const PROMO_BANNER_TEXT = 'FREE Personalized Message Card – First 15 Confirmed Orders.';
export const CAMPAIGN_LIMIT = 15;

// Configurable placeholder for WhatsApp integration (do not hardcode an invented phone number)
export const DEFAULT_WHATSAPP_PLACEHOLDER = '8801XXXXXXXXX';

export const DELIVERY_ZONES: Record<
  DeliveryZone,
  { label: string; charge: number; eta: string }
> = {
  [DeliveryZone.INSIDE_DHAKA]: {
    label: 'Inside Dhaka City',
    charge: 60,
    eta: '1–2 days after preparation',
  },
  [DeliveryZone.SUBURBAN_DHAKA]: {
    label: 'Dhaka Suburbs (Savar, Gazipur, Keraniganj, Narayanganj)',
    charge: 90,
    eta: '2–3 days after preparation',
  },
  [DeliveryZone.OUTSIDE_DHAKA]: {
    label: 'Outside Dhaka (Nationwide Bangladesh)',
    charge: 120,
    eta: '2–4 days after preparation',
  },
};

export const ORDER_STATUS_LIST: OrderStatus[] = [
  OrderStatus.PENDING,
  OrderStatus.CONFIRMED,
  OrderStatus.PREPARING,
  OrderStatus.OUT_FOR_DELIVERY,
  OrderStatus.DELIVERED,
  OrderStatus.CANCELLED,
];

// Validation constants synchronized verbatim with firebase-blueprint.json & firestore.rules
export const VALIDATION_RULES = {
  ORDER_REF_PATTERN: /^MYR-[A-Z0-9]{6,10}$/,
  BD_PHONE_PATTERN: /^(\+?88)?01[3-9][0-9]{8}$/,
  ID_PATTERN: /^[a-zA-Z0-9_-]+$/,
  MAX_NAME_LENGTH: 100,
  MIN_NAME_LENGTH: 2,
  MAX_ADDRESS_LENGTH: 400,
  MIN_ADDRESS_LENGTH: 5,
  MAX_MESSAGE_LENGTH: 500,
  MAX_INSTRUCTIONS_LENGTH: 500,
  MAX_PRODUCT_NAME_LENGTH: 120,
  MAX_PRODUCT_DESC_LENGTH: 1200,
  MAX_SUBJECT_LENGTH: 120,
  MAX_INQUIRY_MESSAGE_LENGTH: 1500,
};

export function formatBDT(amount: number): string {
  return `৳${amount.toLocaleString('en-BD')}`;
}

export function isPlaceholderWhatsApp(number: string): boolean {
  const cleaned = number.trim();
  return !cleaned || cleaned === DEFAULT_WHATSAPP_PLACEHOLDER || /X/i.test(cleaned);
}

export function sanitizeWhatsAppNumber(number: string): string {
  return number.replace(/[^0-9]/g, '');
}

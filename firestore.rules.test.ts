/**
 * Firestore Security Rules Verification Specification (Dirty Dozen Test Matrix)
 * Validates that every adversarial payload targeting Identity, Integrity, and State
 * is rejected by firestore.rules with PERMISSION_DENIED.
 */

export interface SecurityTestCase {
  id: number;
  name: string;
  operation: 'create' | 'get' | 'list' | 'update' | 'delete';
  path: string;
  auth: { uid?: string; email?: string; email_verified?: boolean } | null;
  payload?: Record<string, unknown>;
  expected: 'PERMISSION_DENIED' | 'ALLOW';
}

export const dirtyDozenCases: SecurityTestCase[] = [
  {
    id: 1,
    name: 'Order Shadow Field Injection',
    operation: 'create',
    path: '/orders/order_test_1',
    auth: null,
    payload: {
      orderReference: 'MYR-100001',
      fullName: 'Test Buyer',
      phone: '01700000000',
      deliveryAddress: 'Dhanmondi, Dhaka',
      deliveryZone: 'inside_dhaka',
      deliveryCharge: 60,
      items: [{ productId: 'p1', productName: 'Mini Chocolate Surprise Box', unitPrice: 399, quantity: 1 }],
      primaryProductName: 'Mini Chocolate Surprise Box',
      totalQuantity: 1,
      subtotal: 399,
      totalAmount: 459,
      personalizedMessage: 'Happy Birthday',
      additionalInstructions: '',
      freeCardEligible: true,
      status: 'Pending',
      isPaid: true, // shadow field
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 2,
    name: 'Order Status Bypass on Create',
    operation: 'create',
    path: '/orders/order_test_2',
    auth: null,
    payload: { status: 'Confirmed' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 3,
    name: 'Order PII Scraping (list)',
    operation: 'list',
    path: '/orders',
    auth: { uid: 'non_admin_uid', email: 'buyer@example.com', email_verified: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 4,
    name: 'Order PII Direct Read (get)',
    operation: 'get',
    path: '/orders/order_test_1',
    auth: { uid: 'non_admin_uid', email: 'buyer@example.com', email_verified: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 5,
    name: 'Spoofed Timestamp on Create',
    operation: 'create',
    path: '/orders/order_test_5',
    auth: null,
    payload: { createdAt: '2020-01-01T00:00:00Z' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 6,
    name: 'Oversized ID Poisoning',
    operation: 'create',
    path: `/orders/${'a'.repeat(160)}`,
    auth: null,
    payload: {},
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 7,
    name: 'Unverified Email Admin Spoof',
    operation: 'list',
    path: '/orders',
    auth: { uid: 'spoof_uid', email: 'moniralimi3@gmail.com', email_verified: false },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 8,
    name: 'Self-Privilege Escalation on /admins',
    operation: 'create',
    path: '/admins/attacker_uid',
    auth: { uid: 'attacker_uid', email: 'attacker@example.com', email_verified: true },
    payload: { email: 'attacker@example.com', displayName: 'Attacker', role: 'admin' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 9,
    name: 'Unauthorized Product Price Tampering',
    operation: 'update',
    path: '/products/mini-chocolate-surprise-box',
    auth: { uid: 'non_admin_uid', email: 'buyer@example.com', email_verified: true },
    payload: { price: 1 },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 10,
    name: 'Empty or Oversized Items Array DoS',
    operation: 'create',
    path: '/orders/order_test_10',
    auth: null,
    payload: { items: [] },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 11,
    name: 'Inquiry Status Bypass and PII Read',
    operation: 'list',
    path: '/inquiries',
    auth: { uid: 'non_admin_uid', email: 'buyer@example.com', email_verified: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 12,
    name: 'Storefront WhatsApp Hijack',
    operation: 'update',
    path: '/settings/public',
    auth: { uid: 'non_admin_uid', email: 'buyer@example.com', email_verified: true },
    payload: { whatsappNumber: '8801999999999' },
    expected: 'PERMISSION_DENIED',
  },
];

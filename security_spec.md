# MAYARA Security Specification (Phase 0 TDD)

## 1. Data Invariants
1. **Product Catalog Integrity (`/products/{productId}`)**:
   - Anyone can browse (`get`, `list`) products, but only verified Admins (`isAdmin()`) may create, update, or delete products.
   - Every product requires a positive numeric `price`, bounded string fields, an `includes` array of `<= 12` items, and server-validated `createdAt` / `updatedAt` timestamps (`request.time`).
2. **Order PII & Status Integrity (`/orders/{orderId}`)**:
   - Customers (including guest buyers without Google accounts) can submit a new order (`create`) only with `status == 'Pending'`, valid Bangladesh phone format, bounded item list (`1 <= items.size() <= 20`), valid `orderReference` (`^MYR-[A-Z0-9]{6,10}$`), and server-verified timestamps.
   - Orders contain customer PII (`fullName`, `phone`, `deliveryAddress`). Therefore, `get`, `list`, `update`, and `delete` are strictly restricted to `isAdmin()`. No customer or unauthenticated user can read or scrape any order.
3. **Contact Inquiry PII Protection (`/inquiries/{inquiryId}`)**:
   - Anyone can submit a contact inquiry (`create`) with `status == 'New'` and server timestamp `createdAt == request.time`.
   - Only `isAdmin()` can `get`, `list`, `update`, or `delete` inquiries.
4. **Storefront Settings (`/settings/{settingId}`)**:
   - Only `/settings/public` is readable (`get`) publicly so the floating WhatsApp widget and campaign counter work without authentication. `list`, `create`, `update`, `delete` are restricted to `isAdmin()`.
5. **Admin Roster (`/admins/{adminId}`)**:
   - Users can `get` only their own `/admins/{request.auth.uid}` document to check authorization without permission-denied errors; `list`, `create`, `update`, `delete` are strictly limited to `isAdmin()`.
   - Admin identity requires `request.auth != null`, `request.auth.token.email_verified == true`, and either an existing `/admins/{uid}` document or the bootstrapped verified admin email.

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Order Shadow Field Injection**: Creating an order with an extra `isPaid: true` or `discount: 500` key. Must fail via `keys().hasOnly(...)`.
2. **Order Status Bypass on Create**: Creating an order with `status: 'Confirmed'` or `status: 'Delivered'`. Must fail via `incoming().status == 'Pending'`.
3. **Order PII Scraping (`list`)**: Unauthenticated or non-admin user querying `/orders`. Must fail via `allow list: if isAdmin()`.
4. **Order PII Direct Read (`get`)**: Non-admin user reading `/orders/order-123`. Must fail via `allow get: if isAdmin()`.
5. **Spoofed Timestamp on Create**: Submitting `createdAt: Timestamp(2020-01-01)` instead of `request.time`. Must fail via `incoming().createdAt == request.time`.
6. **Oversized ID Poisoning**: Creating `/orders/<200-char-id>` or `/orders/invalid$id`. Must fail via `isValidId(orderId)`.
7. **Unverified Email Admin Spoof**: Authenticated user with `email_verified: false` claiming admin email. Must fail via `email_verified == true`.
8. **Self-Privilege Escalation**: Signed-in non-admin writing `/admins/{ownUid}`. Must fail via `allow create: if isAdmin()`.
9. **Unauthorized Product Price Tampering**: Non-admin updating `/products/mini-chocolate-surprise-box` price to `1`. Must fail via `allow update: if isAdmin()`.
10. **Unbounded Items Array DoS**: Creating an order with `items: []` or 25 items. Must fail via `items.size() >= 1 && items.size() <= 20`.
11. **Inquiry Shadow Update / Read**: Non-admin listing `/inquiries` or setting `status: 'Reviewed'` on create. Must fail.
12. **Settings Tampering**: Non-admin modifying `/settings/public` `whatsappNumber` to hijack customer chats. Must fail via `allow write: if isAdmin()`.

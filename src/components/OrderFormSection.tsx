import React, { useEffect, useState } from 'react';
import { CheckCircle2, Info, MessageCircle, ShoppingBag } from 'lucide-react';
import {
  DELIVERY_ZONES,
  formatBDT,
  PROMO_BANNER_TEXT,
  VALIDATION_RULES,
} from '../config/storeConfig';
import { useStore } from '../context/StoreContext';
import { createOrder } from '../services/firestoreService';
import { DeliveryZone, OrderLineItem } from '../types/mayara';

interface OrderReceipt {
  orderReference: string;
  fullName: string;
  phone: string;
  deliveryAddress: string;
  deliveryZoneLabel: string;
  items: OrderLineItem[];
  subtotal: number;
  deliveryCharge: number;
  totalAmount: number;
  personalizedMessage: string;
  savedToDatabase: boolean;
}

export function OrderFormSection({
  forceMode,
  heading = 'Place Your Gift Order',
}: {
  forceMode?: 'cart' | 'direct';
  heading?: string;
}) {
  const {
    products,
    cart,
    orderDraft,
    clearCart,
    backendConnected,
    openWhatsAppComposer,
  } = useStore();

  const [orderSource, setOrderSource] = useState<'cart' | 'direct'>(() => {
    if (forceMode) return forceMode;
    if (orderDraft.mode === 'cart' && cart.length > 0) return 'cart';
    return 'direct';
  });

  const [selectedProductId, setSelectedProductId] = useState<string>(
    orderDraft.productId || products[0]?.id || ''
  );
  const [quantity, setQuantity] = useState<number>(orderDraft.quantity || 1);
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [deliveryZone, setDeliveryZone] = useState<DeliveryZone>(
    DeliveryZone.INSIDE_DHAKA
  );
  const [personalizedMessage, setPersonalizedMessage] = useState(
    orderDraft.personalizedMessage || ''
  );
  const [additionalInstructions, setAdditionalInstructions] = useState('');

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [receipt, setReceipt] = useState<OrderReceipt | null>(null);

  useEffect(() => {
    if (forceMode) {
      setOrderSource(forceMode);
    } else if (orderDraft.mode === 'cart' && cart.length > 0) {
      setOrderSource('cart');
    } else if (orderDraft.mode === 'direct') {
      setOrderSource('direct');
      if (orderDraft.productId) setSelectedProductId(orderDraft.productId);
      setQuantity(orderDraft.quantity || 1);
      if (orderDraft.personalizedMessage) {
        setPersonalizedMessage(orderDraft.personalizedMessage);
      }
    }
  }, [forceMode, orderDraft, cart.length]);

  useEffect(() => {
    if (!selectedProductId && products.length > 0) {
      setSelectedProductId(products[0].id);
    }
  }, [products, selectedProductId]);

  const activeDirectProduct =
    products.find((p) => p.id === selectedProductId) || products[0];

  const activeItems: OrderLineItem[] =
    orderSource === 'cart' && cart.length > 0
      ? cart.map((item) => ({
          productId: item.productId,
          productName: item.productName,
          unitPrice: item.unitPrice,
          quantity: item.quantity,
          ...(item.personalizedMessage
            ? { personalizedMessage: item.personalizedMessage }
            : {}),
        }))
      : activeDirectProduct
        ? [
            {
              productId: activeDirectProduct.id,
              productName: activeDirectProduct.name,
              unitPrice: activeDirectProduct.price,
              quantity,
              ...(personalizedMessage.trim()
                ? { personalizedMessage: personalizedMessage.trim() }
                : {}),
            },
          ]
        : [];

  const subtotal = activeItems.reduce(
    (sum, item) => sum + item.unitPrice * item.quantity,
    0
  );
  const totalQuantity = activeItems.reduce((sum, item) => sum + item.quantity, 0);
  const deliveryCharge = DELIVERY_ZONES[deliveryZone].charge;
  const totalAmount = subtotal + deliveryCharge;

  const validate = (): boolean => {
    const nextErrors: Record<string, string> = {};
    const trimmedName = fullName.trim();
    const cleanedPhone = phone.trim().replace(/[\s-]/g, '');
    const trimmedAddress = deliveryAddress.trim();

    if (
      trimmedName.length < VALIDATION_RULES.MIN_NAME_LENGTH ||
      trimmedName.length > VALIDATION_RULES.MAX_NAME_LENGTH
    ) {
      nextErrors.fullName = 'Please enter your full name (2–100 characters).';
    }

    if (!VALIDATION_RULES.BD_PHONE_PATTERN.test(cleanedPhone)) {
      nextErrors.phone =
        'Enter a valid Bangladesh mobile number (e.g., 017XXXXXXXX or +88017XXXXXXXX).';
    }

    if (
      trimmedAddress.length < VALIDATION_RULES.MIN_ADDRESS_LENGTH ||
      trimmedAddress.length > VALIDATION_RULES.MAX_ADDRESS_LENGTH
    ) {
      nextErrors.deliveryAddress =
        'Please provide a complete delivery address (house, road, area, city).';
    }

    if (activeItems.length === 0) {
      nextErrors.items = 'Please select at least one gift product.';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);

    if (!validate()) return;

    if (!backendConnected) {
      setSubmitError(
        'Database backend is not configured. This form is currently in inquiry-only mode and your order has NOT been saved to a database. Please use the WhatsApp button to send your inquiry directly.'
      );
      return;
    }

    setSubmitting(true);
    try {
      const result = await createOrder({
        fullName,
        phone,
        deliveryAddress,
        deliveryZone,
        items: activeItems,
        personalizedMessage,
        additionalInstructions,
      });

      const wasCartOrder = orderSource === 'cart' && cart.length > 0;
      if (wasCartOrder) {
        clearCart();
      }

      setReceipt({
        orderReference: result.orderReference,
        fullName: fullName.trim(),
        phone: phone.trim(),
        deliveryAddress: deliveryAddress.trim(),
        deliveryZoneLabel: DELIVERY_ZONES[deliveryZone].label,
        items: activeItems,
        subtotal: result.subtotal,
        deliveryCharge: result.deliveryCharge,
        totalAmount: result.totalAmount,
        personalizedMessage: personalizedMessage.trim(),
        savedToDatabase: true,
      });
    } catch (err) {
      console.error('Order submission failed:', err);
      setSubmitError(
        'We could not save your order to the database right now. Your order has not been recorded—please try again or send your order details via WhatsApp.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (receipt) {
    return (
      <div className="bg-white rounded-2xl border border-[#C58B8A]/25 p-6 sm:p-10 shadow-xs">
        <div className="flex items-start gap-4 mb-6">
          <div className="w-12 h-12 rounded-full bg-[#F8DCE5] flex items-center justify-center shrink-0">
            <CheckCircle2 className="w-6 h-6 text-[#A66D6C]" />
          </div>
          <div>
            <p className="text-xs font-semibold text-[#A66D6C] mb-1">
              Pre-Order Received · Status: Pending Confirmation
            </p>
            <h3 className="font-display text-2xl sm:text-3xl font-semibold text-[#333333]">
              Thank you, {receipt.fullName}!
            </h3>
            <p className="text-sm text-[#665C5E] mt-1">
              Your order has been securely saved. Keep your unique reference below for
              tracking and confirmation.
            </p>
          </div>
        </div>

        <div className="rounded-xl bg-[#FFF9F3] border border-[#C58B8A]/20 p-5 mb-6">
          <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[#C58B8A]/15">
            <div>
              <span className="text-xs text-[#665C5E] block">Order Reference</span>
              <span className="font-mono text-lg font-bold text-[#333333] tabular-nums">
                {receipt.orderReference}
              </span>
            </div>
            <div className="text-left sm:text-right">
              <span className="text-xs text-[#665C5E] block">Estimated Total</span>
              <span className="text-lg font-semibold text-[#333333] tabular-nums">
                {formatBDT(receipt.totalAmount)}
              </span>
            </div>
          </div>

          <div className="py-4 space-y-2 border-b border-[#C58B8A]/15 text-sm">
            {receipt.items.map((item) => (
              <div
                key={`${item.productId}-${item.productName}`}
                className="flex items-center justify-between gap-4"
              >
                <span className="text-[#333333]">
                  {item.productName} × {item.quantity}
                </span>
                <span className="font-medium tabular-nums text-[#333333]">
                  {formatBDT(item.unitPrice * item.quantity)}
                </span>
              </div>
            ))}
            <div className="flex items-center justify-between gap-4 text-[#665C5E]">
              <span>Separate Delivery Charge ({receipt.deliveryZoneLabel})</span>
              <span className="tabular-nums">{formatBDT(receipt.deliveryCharge)}</span>
            </div>
          </div>

          <div className="pt-4 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-[#665C5E]">
            <div>
              <strong className="text-[#333333] block">Phone</strong>
              {receipt.phone}
            </div>
            <div>
              <strong className="text-[#333333] block">Delivery Address</strong>
              {receipt.deliveryAddress}
            </div>
            {receipt.personalizedMessage && (
              <div className="sm:col-span-2">
                <strong className="text-[#333333] block">Personalized Message</strong>
                “{receipt.personalizedMessage}”
              </div>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() =>
              openWhatsAppComposer({
                productName: receipt.items[0]?.productName,
                quantity: receipt.items[0]?.quantity ?? 1,
                personalizedMessage: `Order Ref: ${receipt.orderReference}. ${receipt.personalizedMessage}`,
              })
            }
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#25D366] text-white text-sm font-medium hover:bg-[#1FB858] transition-colors cursor-pointer"
          >
            <MessageCircle className="w-4 h-4" />
            <span>Confirm on WhatsApp</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setReceipt(null);
              setFullName('');
              setPhone('');
              setDeliveryAddress('');
              setPersonalizedMessage('');
              setAdditionalInstructions('');
            }}
            className="px-5 py-2.5 rounded-xl border border-[#C58B8A]/35 text-sm font-medium text-[#333333] hover:bg-[#F8DCE5]/40 transition-colors cursor-pointer"
          >
            Place Another Order
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      <form
        onSubmit={handleSubmit}
        noValidate
        className="lg:col-span-7 bg-white rounded-2xl border border-[#C58B8A]/20 p-6 sm:p-8 space-y-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#C58B8A]/15 pb-4">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#333333]">
              {heading}
            </h2>
            <p className="text-sm text-[#665C5E] mt-1">
              Pre-order / Made after Order · Freshly prepared once confirmed
            </p>
          </div>

          {cart.length > 0 && !forceMode && (
            <div className="inline-flex rounded-lg bg-[#FFF9F3] p-1 border border-[#C58B8A]/20">
              <button
                type="button"
                onClick={() => setOrderSource('direct')}
                className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                  orderSource === 'direct'
                    ? 'bg-[#C58B8A] text-white'
                    : 'text-[#665C5E] hover:text-[#333333]'
                }`}
              >
                Single Gift
              </button>
              <button
                type="button"
                onClick={() => setOrderSource('cart')}
                className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                  orderSource === 'cart'
                    ? 'bg-[#C58B8A] text-white'
                    : 'text-[#665C5E] hover:text-[#333333]'
                }`}
              >
                Cart ({cart.length})
              </button>
            </div>
          )}
        </div>

        {submitError && (
          <div
            role="alert"
            className="rounded-xl bg-red-50 border border-red-200 p-4 text-sm text-red-900"
          >
            {submitError}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div>
            <label
              htmlFor="order-fullname"
              className="block text-xs font-semibold text-[#333333] mb-1.5"
            >
              Full Name <span className="text-[#A66D6C]">*</span>
            </label>
            <input
              id="order-fullname"
              type="text"
              required
              maxLength={VALIDATION_RULES.MAX_NAME_LENGTH}
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="e.g., Nusrat Jahan"
              className="w-full rounded-xl border border-[#C58B8A]/30 bg-[#FFF9F3]/50 px-4 py-2.5 text-sm text-[#333333] focus:bg-white focus:outline-none focus:border-[#C58B8A]"
            />
            {errors.fullName && (
              <p className="mt-1 text-xs text-red-700">{errors.fullName}</p>
            )}
          </div>

          <div>
            <label
              htmlFor="order-phone"
              className="block text-xs font-semibold text-[#333333] mb-1.5"
            >
              Phone Number (Bangladesh) <span className="text-[#A66D6C]">*</span>
            </label>
            <input
              id="order-phone"
              type="tel"
              required
              maxLength={15}
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="01XXXXXXXXX"
              className="w-full rounded-xl border border-[#C58B8A]/30 bg-[#FFF9F3]/50 px-4 py-2.5 text-sm text-[#333333] focus:bg-white focus:outline-none focus:border-[#C58B8A]"
            />
            {errors.phone && (
              <p className="mt-1 text-xs text-red-700">{errors.phone}</p>
            )}
          </div>
        </div>

        <div>
          <label
            htmlFor="order-address"
            className="block text-xs font-semibold text-[#333333] mb-1.5"
          >
            Delivery Address <span className="text-[#A66D6C]">*</span>
          </label>
          <textarea
            id="order-address"
            rows={2}
            required
            maxLength={VALIDATION_RULES.MAX_ADDRESS_LENGTH}
            value={deliveryAddress}
            onChange={(e) => setDeliveryAddress(e.target.value)}
            placeholder="House, Road, Area / Campus Hall, District"
            className="w-full rounded-xl border border-[#C58B8A]/30 bg-[#FFF9F3]/50 px-4 py-2.5 text-sm text-[#333333] focus:bg-white focus:outline-none focus:border-[#C58B8A]"
          />
          {errors.deliveryAddress && (
            <p className="mt-1 text-xs text-red-700">{errors.deliveryAddress}</p>
          )}
        </div>

        <div>
          <label
            htmlFor="order-zone"
            className="block text-xs font-semibold text-[#333333] mb-1.5"
          >
            Delivery Area (Separate Delivery Charge) <span className="text-[#A66D6C]">*</span>
          </label>
          <select
            id="order-zone"
            value={deliveryZone}
            onChange={(e) => setDeliveryZone(e.target.value as DeliveryZone)}
            className="w-full rounded-xl border border-[#C58B8A]/30 bg-[#FFF9F3]/50 px-4 py-2.5 text-sm text-[#333333] focus:bg-white focus:outline-none focus:border-[#C58B8A]"
          >
            {Object.entries(DELIVERY_ZONES).map(([zoneKey, info]) => (
              <option key={zoneKey} value={zoneKey}>
                {info.label} — {formatBDT(info.charge)} ({info.eta})
              </option>
            ))}
          </select>
        </div>

        {orderSource === 'direct' ? (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
            <div className="sm:col-span-2">
              <label
                htmlFor="order-product"
                className="block text-xs font-semibold text-[#333333] mb-1.5"
              >
                Product Selection <span className="text-[#A66D6C]">*</span>
              </label>
              <select
                id="order-product"
                value={selectedProductId}
                onChange={(e) => setSelectedProductId(e.target.value)}
                className="w-full rounded-xl border border-[#C58B8A]/30 bg-[#FFF9F3]/50 px-4 py-2.5 text-sm text-[#333333] focus:bg-white focus:outline-none focus:border-[#C58B8A]"
              >
                {products
                  .filter((p) => p.inStock)
                  .map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} — {formatBDT(p.price)}
                    </option>
                  ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="order-qty"
                className="block text-xs font-semibold text-[#333333] mb-1.5"
              >
                Quantity <span className="text-[#A66D6C]">*</span>
              </label>
              <div className="flex items-center justify-between rounded-xl border border-[#C58B8A]/30 bg-[#FFF9F3]/50 px-2 py-1">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="w-9 h-8 rounded-lg text-base font-semibold text-[#333333] hover:bg-[#F8DCE5]/50 cursor-pointer"
                >
                  −
                </button>
                <span
                  id="order-qty"
                  className="text-sm font-semibold tabular-nums text-[#333333]"
                >
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(50, q + 1))}
                  className="w-9 h-8 rounded-lg text-base font-semibold text-[#333333] hover:bg-[#F8DCE5]/50 cursor-pointer"
                >
                  +
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div className="rounded-xl bg-[#FFF9F3] border border-[#C58B8A]/20 p-4">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#333333] mb-2">
              <ShoppingBag className="w-4 h-4 text-[#C58B8A]" />
              <span>Ordering {cart.length} item(s) from your Shopping Cart</span>
            </div>
            <ul className="space-y-1.5 text-sm text-[#665C5E]">
              {cart.map((item) => (
                <li key={item.productId} className="flex justify-between gap-4">
                  <span>
                    {item.productName} × {item.quantity}
                  </span>
                  <span className="tabular-nums font-medium text-[#333333]">
                    {formatBDT(item.unitPrice * item.quantity)}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}

        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label
              htmlFor="order-message"
              className="text-xs font-semibold text-[#333333]"
            >
              Personalized Message (Card Note)
            </label>
            <span className="text-[11px] text-[#665C5E] tabular-nums">
              {personalizedMessage.length}/{VALIDATION_RULES.MAX_MESSAGE_LENGTH}
            </span>
          </div>
          <textarea
            id="order-message"
            rows={3}
            maxLength={VALIDATION_RULES.MAX_MESSAGE_LENGTH}
            value={personalizedMessage}
            onChange={(e) => setPersonalizedMessage(e.target.value)}
            placeholder="Write the heartfelt note you would like included with your gift..."
            className="w-full rounded-xl border border-[#C58B8A]/30 bg-[#FFF9F3]/50 px-4 py-2.5 text-sm text-[#333333] focus:bg-white focus:outline-none focus:border-[#C58B8A]"
          />
        </div>

        <div>
          <label
            htmlFor="order-instructions"
            className="block text-xs font-semibold text-[#333333] mb-1.5"
          >
            Additional Instructions (Optional)
          </label>
          <textarea
            id="order-instructions"
            rows={2}
            maxLength={VALIDATION_RULES.MAX_INSTRUCTIONS_LENGTH}
            value={additionalInstructions}
            onChange={(e) => setAdditionalInstructions(e.target.value)}
            placeholder="Preferred delivery date, call-before-delivery note, or surprise timing..."
            className="w-full rounded-xl border border-[#C58B8A]/30 bg-[#FFF9F3]/50 px-4 py-2.5 text-sm text-[#333333] focus:bg-white focus:outline-none focus:border-[#C58B8A]"
          />
        </div>

        <button
          type="submit"
          disabled={submitting || activeItems.length === 0}
          className="w-full py-3.5 px-6 rounded-xl bg-[#C58B8A] text-white text-sm font-semibold hover:bg-[#A66D6C] transition-colors disabled:opacity-50 cursor-pointer"
        >
          {submitting
            ? 'Submitting Pre-Order...'
            : `Submit Order · ${formatBDT(totalAmount)}`}
        </button>
      </form>

      {/* Live Order Summary */}
      <aside className="lg:col-span-5 bg-[#FFF9F3] rounded-2xl border border-[#C58B8A]/25 p-6 sm:p-8 lg:sticky lg:top-24 space-y-5">
        <h3 className="font-display text-xl font-semibold text-[#333333]">
          Order Summary
        </h3>

        <div className="space-y-3 border-b border-[#C58B8A]/15 pb-4">
          {activeItems.map((item) => (
            <div
              key={`${item.productId}-${item.productName}`}
              className="flex items-start justify-between gap-4 text-sm"
            >
              <div>
                <p className="font-medium text-[#333333]">{item.productName}</p>
                <p className="text-xs text-[#665C5E] tabular-nums">
                  {formatBDT(item.unitPrice)} × {item.quantity}
                </p>
              </div>
              <span className="font-semibold text-[#333333] tabular-nums">
                {formatBDT(item.unitPrice * item.quantity)}
              </span>
            </div>
          ))}
        </div>

        <div className="space-y-2.5 text-sm border-b border-[#C58B8A]/15 pb-4">
          <div className="flex items-center justify-between text-[#665C5E]">
            <span>Product Subtotal ({totalQuantity} item{totalQuantity === 1 ? '' : 's'})</span>
            <span className="font-medium text-[#333333] tabular-nums">
              {formatBDT(subtotal)}
            </span>
          </div>
          <div className="flex items-center justify-between text-[#665C5E]">
            <span>Delivery Charge ({DELIVERY_ZONES[deliveryZone].label})</span>
            <span className="font-medium text-[#333333] tabular-nums">
              {formatBDT(deliveryCharge)}
            </span>
          </div>
        </div>

        <div className="flex items-baseline justify-between">
          <span className="text-base font-semibold text-[#333333]">Total Payable</span>
          <span className="text-2xl font-semibold text-[#333333] tabular-nums">
            {formatBDT(totalAmount)}
          </span>
        </div>

        <div className="rounded-xl bg-[#E9E2F5]/65 border border-[#C58B8A]/15 p-4 text-xs text-[#333333] space-y-2 leading-relaxed">
          <p className="font-semibold">{PROMO_BANNER_TEXT}</p>
          <p className="flex items-start gap-2 text-[#665C5E]">
            <Info className="w-4 h-4 text-[#C58B8A] shrink-0 mt-0.5" />
            <span>
              Delivery charges are shown separately and are not included in product
              prices. Gifts are made after your order is confirmed.
            </span>
          </p>
        </div>
      </aside>
    </div>
  );
}

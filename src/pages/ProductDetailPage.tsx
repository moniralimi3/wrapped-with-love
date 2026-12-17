import { useEffect, useState } from 'react';
import { ArrowLeft, Check, MessageCircle, ShoppingBag } from 'lucide-react';
import { ResilientImage } from '../components/ResilientImage';
import { formatBDT, PROMO_BANNER_TEXT } from '../config/storeConfig';
import { useStore } from '../context/StoreContext';

export function ProductDetailPage() {
  const {
    products,
    selectedProductId,
    navigate,
    addToCart,
    startDirectOrder,
    openWhatsAppComposer,
  } = useStore();

  const product =
    products.find((p) => p.id === selectedProductId) || products[0] || null;

  const [quantity, setQuantity] = useState(1);
  const [personalizedMessage, setPersonalizedMessage] = useState('');

  useEffect(() => {
    setQuantity(1);
    setPersonalizedMessage('');
  }, [selectedProductId]);

  if (!product) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-16 text-center">
        <h1 className="font-display text-2xl font-semibold text-[#333333] mb-4">
          Product not found
        </h1>
        <button
          type="button"
          onClick={() => navigate('shop')}
          className="px-5 py-2.5 rounded-xl bg-[#C58B8A] text-white text-sm font-medium cursor-pointer"
        >
          Back to Shop
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 sm:py-14">
      <button
        type="button"
        onClick={() => navigate('shop')}
        className="inline-flex items-center gap-2 text-sm font-medium text-[#665C5E] hover:text-[#333333] transition-colors mb-8 cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to Shop</span>
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
        {/* Product Image & Includes */}
        <div className="lg:col-span-6 space-y-6 lg:sticky lg:top-24">
          <div className="aspect-[4/3] rounded-2xl overflow-hidden bg-white border border-[#C58B8A]/20 shadow-xs">
            <ResilientImage
              src={product.imageUrl}
              alt={product.name}
              fallbackTitle={product.name}
              className="w-full h-full object-cover"
            />
          </div>

          {product.includes.length > 0 && (
            <div className="bg-white rounded-2xl border border-[#C58B8A]/15 p-6">
              <h2 className="font-display text-lg font-semibold text-[#333333] mb-3">
                What&apos;s Inside
              </h2>
              <ul className="space-y-2">
                {product.includes.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-2.5 text-sm text-[#665C5E]"
                  >
                    <Check className="w-4 h-4 text-[#C58B8A] shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* Contiguous Purchase Module */}
        <div className="lg:col-span-6 bg-white rounded-2xl border border-[#C58B8A]/20 p-6 sm:p-8 space-y-6">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#665C5E] mb-2">
              <span>{product.category}</span>
              <span aria-hidden="true">·</span>
              <span>{product.occasion}</span>
              <span aria-hidden="true">·</span>
              <span>{product.prepTime}</span>
            </div>

            <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#333333] text-balance">
              {product.name}
            </h1>

            <div className="mt-4 flex items-baseline gap-3">
              <span className="text-3xl font-semibold text-[#333333] tabular-nums">
                {formatBDT(product.price)}
              </span>
              <span className="text-xs text-[#665C5E]">
                Delivery charge separate at checkout
              </span>
            </div>
          </div>

          <p className="text-sm sm:text-base text-[#665C5E] leading-relaxed border-t border-[#C58B8A]/15 pt-5">
            {product.description}
          </p>

          <div className="rounded-xl bg-[#E9E2F5]/60 border border-[#C58B8A]/15 px-4 py-3 text-xs font-medium text-[#333333]">
            {PROMO_BANNER_TEXT}
          </div>

          {/* Quantity Selector */}
          <div>
            <label
              htmlFor="pdp-quantity"
              className="block text-xs font-semibold text-[#333333] mb-2"
            >
              Quantity
            </label>
            <div className="inline-flex items-center rounded-xl border border-[#C58B8A]/30 bg-[#FFF9F3]">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                aria-label="Decrease quantity"
                className="w-11 h-11 flex items-center justify-center text-base font-semibold text-[#333333] hover:bg-[#F8DCE5]/50 rounded-l-xl cursor-pointer"
              >
                −
              </button>
              <span
                id="pdp-quantity"
                className="w-12 text-center text-sm font-semibold tabular-nums text-[#333333]"
              >
                {quantity}
              </span>
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.min(50, q + 1))}
                aria-label="Increase quantity"
                className="w-11 h-11 flex items-center justify-center text-base font-semibold text-[#333333] hover:bg-[#F8DCE5]/50 rounded-r-xl cursor-pointer"
              >
                +
              </button>
            </div>
          </div>

          {/* Personalized Message Field */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label
                htmlFor="pdp-message"
                className="text-xs font-semibold text-[#333333]"
              >
                Personalized Message (Included Card Note)
              </label>
              <span className="text-[11px] text-[#665C5E] tabular-nums">
                {personalizedMessage.length}/300
              </span>
            </div>
            <textarea
              id="pdp-message"
              rows={3}
              maxLength={300}
              value={personalizedMessage}
              onChange={(e) => setPersonalizedMessage(e.target.value)}
              placeholder="Write a birthday wish, thank-you note, or personal message..."
              className="w-full rounded-xl border border-[#C58B8A]/30 bg-[#FFF9F3]/50 px-4 py-3 text-sm text-[#333333] placeholder:text-[#665C5E]/60 focus:bg-white focus:outline-none focus:border-[#C58B8A]"
            />
          </div>

          {/* Primary Action Buttons */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
            <button
              type="button"
              disabled={!product.inStock}
              onClick={() => addToCart(product, quantity, personalizedMessage)}
              className="inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl border border-[#C58B8A] text-[#333333] text-sm font-semibold hover:bg-[#F8DCE5]/45 transition-colors disabled:opacity-50 cursor-pointer"
            >
              <ShoppingBag className="w-4 h-4 text-[#C58B8A]" />
              <span>Add to Cart</span>
            </button>

            <button
              type="button"
              disabled={!product.inStock}
              onClick={() => startDirectOrder(product, quantity, personalizedMessage)}
              className="inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl bg-[#C58B8A] text-white text-sm font-semibold hover:bg-[#A66D6C] transition-colors disabled:opacity-50 cursor-pointer"
            >
              <span>Order Now · {formatBDT(product.price * quantity)}</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() =>
              openWhatsAppComposer({
                productName: product.name,
                quantity,
                personalizedMessage,
              })
            }
            className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#FFF9F3] border border-[#25D366]/40 text-[#333333] text-sm font-medium hover:bg-[#25D366]/10 transition-colors cursor-pointer"
          >
            <MessageCircle className="w-4 h-4 text-[#25D366]" />
            <span>Pre-fill WhatsApp Order for This Gift</span>
          </button>
        </div>
      </div>
    </div>
  );
}

import { ArrowRight, ShoppingBag, Trash2 } from 'lucide-react';
import { ResilientImage } from '../components/ResilientImage';
import { formatBDT, PROMO_BANNER_TEXT } from '../config/storeConfig';
import { useStore } from '../context/StoreContext';

export function CartPage() {
  const {
    cart,
    cartCount,
    cartSubtotal,
    updateCartQuantity,
    updateCartMessage,
    removeFromCart,
    navigate,
    startCartCheckout,
  } = useStore();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
      <div className="mb-8">
        <p className="text-xs font-medium text-[#A66D6C] mb-2">Your Selection</p>
        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#333333]">
          Shopping Cart
        </h1>
      </div>

      {cart.length === 0 ? (
        <div className="bg-white rounded-2xl border border-[#C58B8A]/20 p-12 text-center max-w-2xl mx-auto">
          <div className="w-14 h-14 rounded-full bg-[#F8DCE5]/60 flex items-center justify-center mx-auto mb-4">
            <ShoppingBag className="w-6 h-6 text-[#A66D6C]" />
          </div>
          <h2 className="font-display text-2xl font-semibold text-[#333333] mb-2">
            Your cart is empty
          </h2>
          <p className="text-sm text-[#665C5E] mb-6">
            Explore our curated chocolate boxes, best friend hampers, and teddy balloon
            surprises to start your order.
          </p>
          <button
            type="button"
            onClick={() => navigate('shop')}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#C58B8A] text-white text-sm font-semibold hover:bg-[#A66D6C] transition-colors cursor-pointer"
          >
            <span>Explore Gifts</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-8 space-y-4">
            {cart.map((item) => (
              <div
                key={item.productId}
                className="bg-white rounded-2xl border border-[#C58B8A]/20 p-5 sm:p-6 flex flex-col sm:flex-row gap-5"
              >
                <button
                  type="button"
                  onClick={() => navigate('product', item.productId)}
                  className="w-full sm:w-36 aspect-[4/3] rounded-xl overflow-hidden bg-[#FFF9F3] shrink-0 cursor-pointer"
                >
                  <ResilientImage
                    src={item.imageUrl}
                    alt={item.productName}
                    fallbackTitle={item.productName}
                    className="w-full h-full object-cover"
                  />
                </button>

                <div className="flex-1 space-y-3">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <button
                        type="button"
                        onClick={() => navigate('product', item.productId)}
                        className="font-display text-xl font-semibold text-[#333333] hover:text-[#A66D6C] text-left cursor-pointer"
                      >
                        {item.productName}
                      </button>
                      <p className="text-sm text-[#665C5E] tabular-nums mt-0.5">
                        {formatBDT(item.unitPrice)} each
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => removeFromCart(item.productId)}
                      aria-label={`Remove ${item.productName} from cart`}
                      className="p-2 rounded-lg text-[#665C5E] hover:text-red-700 hover:bg-red-50 transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <div>
                    <label
                      htmlFor={`cart-msg-${item.productId}`}
                      className="block text-xs font-medium text-[#665C5E] mb-1"
                    >
                      Personalized Message (Optional)
                    </label>
                    <input
                      id={`cart-msg-${item.productId}`}
                      type="text"
                      maxLength={300}
                      value={item.personalizedMessage}
                      onChange={(e) =>
                        updateCartMessage(item.productId, e.target.value)
                      }
                      placeholder="Add a personalized note for this gift..."
                      className="w-full rounded-lg border border-[#C58B8A]/25 bg-[#FFF9F3]/50 px-3 py-2 text-xs text-[#333333] focus:bg-white focus:outline-none focus:border-[#C58B8A]"
                    />
                  </div>

                  <div className="flex items-center justify-between pt-2">
                    <div className="inline-flex items-center rounded-lg border border-[#C58B8A]/30 bg-[#FFF9F3]">
                      <button
                        type="button"
                        onClick={() =>
                          updateCartQuantity(item.productId, item.quantity - 1)
                        }
                        aria-label={`Decrease ${item.productName} quantity`}
                        className="w-9 h-9 flex items-center justify-center text-sm font-semibold text-[#333333] hover:bg-[#F8DCE5]/50 cursor-pointer"
                      >
                        −
                      </button>
                      <span className="w-10 text-center text-sm font-semibold tabular-nums text-[#333333]">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          updateCartQuantity(item.productId, item.quantity + 1)
                        }
                        aria-label={`Increase ${item.productName} quantity`}
                        className="w-9 h-9 flex items-center justify-center text-sm font-semibold text-[#333333] hover:bg-[#F8DCE5]/50 cursor-pointer"
                      >
                        +
                      </button>
                    </div>

                    <span className="text-base font-semibold text-[#333333] tabular-nums">
                      {formatBDT(item.unitPrice * item.quantity)}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <aside className="lg:col-span-4 bg-white rounded-2xl border border-[#C58B8A]/25 p-6 sm:p-8 lg:sticky lg:top-24 space-y-5">
            <h2 className="font-display text-xl font-semibold text-[#333333]">
              Cart Summary
            </h2>

            <div className="space-y-3 text-sm border-b border-[#C58B8A]/15 pb-4">
              <div className="flex items-center justify-between text-[#665C5E]">
                <span>Total Items</span>
                <span className="font-medium text-[#333333] tabular-nums">
                  {cartCount}
                </span>
              </div>
              <div className="flex items-center justify-between text-[#665C5E]">
                <span>Subtotal (Products)</span>
                <span className="font-semibold text-[#333333] tabular-nums">
                  {formatBDT(cartSubtotal)}
                </span>
              </div>
              <p className="text-xs text-[#665C5E] leading-relaxed pt-1">
                Delivery charges are separate and selected on the next step based on your
                Bangladesh delivery area.
              </p>
            </div>

            <div className="rounded-xl bg-[#E9E2F5]/65 p-3.5 text-xs font-medium text-[#333333]">
              {PROMO_BANNER_TEXT}
            </div>

            <button
              type="button"
              onClick={startCartCheckout}
              className="w-full inline-flex items-center justify-center gap-2 py-3.5 px-5 rounded-xl bg-[#C58B8A] text-white text-sm font-semibold hover:bg-[#A66D6C] transition-colors cursor-pointer"
            >
              <span>Proceed to Order Form</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => navigate('shop')}
              className="w-full py-2.5 px-4 rounded-xl border border-[#C58B8A]/30 text-xs font-medium text-[#333333] hover:bg-[#FFF9F3] transition-colors cursor-pointer"
            >
              Continue Shopping
            </button>
          </aside>
        </div>
      )}
    </div>
  );
}

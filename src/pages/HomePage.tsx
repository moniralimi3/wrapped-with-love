import { ArrowRight, Gift, HeartHandshake, PackageCheck } from 'lucide-react';
import { ProductCard } from '../components/ProductCard';
import { ResilientImage } from '../components/ResilientImage';
import { PROMO_BANNER_TEXT } from '../config/storeConfig';
import { useStore } from '../context/StoreContext';
import { HERO_IMAGE_URL } from '../data/defaultProducts';

export function HomePage() {
  const { products, productsLoading, navigate } = useStore();
  const featuredProducts = products.filter((p) => p.featured).slice(0, 3);
  const displayProducts =
    featuredProducts.length > 0 ? featuredProducts : products.slice(0, 3);

  return (
    <div>
      {/* 1. Storefront Hero */}
      <section className="bg-gradient-to-b from-[#F8DCE5]/45 via-[#FFF9F3] to-[#FFF9F3] border-b border-[#C58B8A]/15">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 sm:py-16 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center">
              <p className="text-xs font-medium tracking-wide text-[#A66D6C] mb-4">
                Online Gift Boutique · Bangladesh · Made After Order
              </p>
              <h1 className="font-display text-4xl sm:text-5xl lg:text-[3.5rem] font-semibold text-[#333333] leading-[1.12] tracking-tight text-balance">
                Make Every Moment Special.
              </h1>
              <p className="mt-5 text-base sm:text-lg text-[#665C5E] leading-relaxed max-w-xl">
                Discover thoughtful and creative gifts for every special moment.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={() => navigate('shop')}
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-[#C58B8A] text-white text-sm font-semibold hover:bg-[#A66D6C] transition-colors cursor-pointer whitespace-nowrap"
                >
                  <span>Explore Gifts</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => navigate('order')}
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl border border-[#C58B8A]/45 bg-white text-[#333333] text-sm font-semibold hover:bg-[#F8DCE5]/40 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <span>Order Now</span>
                </button>
              </div>

              <div className="mt-8 pt-6 border-t border-[#C58B8A]/15 text-xs sm:text-sm text-[#665C5E] flex flex-wrap items-center gap-x-4 gap-y-2">
                <span>Birthdays &amp; Friendship</span>
                <span aria-hidden="true">·</span>
                <span>{PROMO_BANNER_TEXT}</span>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="h-full min-h-[280px] sm:min-h-[360px] rounded-2xl overflow-hidden border border-[#C58B8A]/20 bg-white shadow-sm">
                <ResilientImage
                  src={HERO_IMAGE_URL}
                  alt="MAYARA curated pastel pink and cream gift boxes tied with rose-gold satin ribbons and message card"
                  fallbackTitle="MAYARA Curated Gift Boxes"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Featured Products */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-16 sm:py-20">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-xs font-medium text-[#A66D6C] mb-2">
              Curated Gift Collection
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#333333] text-balance">
              Featured Gifts
            </h2>
          </div>
          <button
            type="button"
            onClick={() => navigate('shop')}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#A66D6C] hover:text-[#333333] transition-colors cursor-pointer self-start sm:self-auto"
          >
            <span>View all gifts</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        {productsLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
            {[1, 2, 3].map((slot) => (
              <div
                key={slot}
                className="bg-white rounded-2xl border border-[#C58B8A]/15 overflow-hidden animate-pulse"
              >
                <div className="aspect-[4/3] bg-[#F8DCE5]/40" />
                <div className="p-6 space-y-3">
                  <div className="h-4 w-24 bg-[#E9E2F5] rounded" />
                  <div className="h-6 w-3/4 bg-[#F8DCE5]/60 rounded" />
                  <div className="h-4 w-full bg-[#FFF9F3] rounded" />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
            {displayProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>

      {/* 3. Made-after-Order Craftsmanship & Campaign Highlight */}
      <section className="bg-[#E9E2F5]/45 border-y border-[#C58B8A]/15">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-16 sm:py-20">
          <div className="max-w-2xl mb-10">
            <p className="text-xs font-medium text-[#A66D6C] mb-2">
              How MAYARA Works
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#333333] text-balance">
              Thoughtfully Prepared After Your Order
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
            <div className="bg-white rounded-2xl border border-[#C58B8A]/15 p-6">
              <div className="w-10 h-10 rounded-xl bg-[#F8DCE5]/70 flex items-center justify-center mb-4">
                <Gift className="w-5 h-5 text-[#A66D6C]" />
              </div>
              <h3 className="font-display text-lg font-semibold text-[#333333] mb-2">
                Crafted on Pre-Order
              </h3>
              <p className="text-sm text-[#665C5E] leading-relaxed">
                Every surprise box, hamper, and balloon arrangement is assembled fresh
                after your order is confirmed so chocolates and ribbons arrive at their
                best.
              </p>
            </div>

            <div className="bg-white rounded-2xl border border-[#C58B8A]/15 p-6">
              <div className="w-10 h-10 rounded-xl bg-[#E9E2F5] flex items-center justify-center mb-4">
                <HeartHandshake className="w-5 h-5 text-[#A66D6C]" />
              </div>
              <h3 className="font-display text-lg font-semibold text-[#333333] mb-2">
                Free Personalized Card Offer
              </h3>
              <p className="text-sm text-[#665C5E] leading-relaxed">
                {PROMO_BANNER_TEXT} Share your personal note when placing your order or
                messaging us on WhatsApp.
              </p>
            </div>

            <div className="bg-white rounded-2xl border border-[#C58B8A]/15 p-6">
              <div className="w-10 h-10 rounded-xl bg-[#FFF9F3] border border-[#C58B8A]/20 flex items-center justify-center mb-4">
                <PackageCheck className="w-5 h-5 text-[#A66D6C]" />
              </div>
              <h3 className="font-display text-lg font-semibold text-[#333333] mb-2">
                Transparent Delivery Across Bangladesh
              </h3>
              <p className="text-sm text-[#665C5E] leading-relaxed">
                Product prices remain clear and honest. Delivery charges are displayed
                separately at checkout based on your delivery zone.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

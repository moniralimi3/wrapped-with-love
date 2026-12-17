import { ArrowRight } from 'lucide-react';
import { ResilientImage } from '../components/ResilientImage';
import { PROMO_BANNER_TEXT } from '../config/storeConfig';
import { useStore } from '../context/StoreContext';
import { ABOUT_IMAGE_URL } from '../data/defaultProducts';

export function AboutPage() {
  const { navigate } = useStore();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 sm:py-16 space-y-16">
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
        <div className="lg:col-span-6 flex flex-col justify-center space-y-5">
          <p className="text-xs font-medium text-[#A66D6C]">Our Story · Bangladesh</p>
          <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-semibold text-[#333333] leading-tight text-balance">
            Thoughtful Gifting, Made After Order
          </h1>
          <p className="text-base sm:text-lg text-[#333333] leading-relaxed">
            MAYARA is an online gift brand created to make special moments more
            meaningful. We offer creative and thoughtful gift options for birthdays,
            friendship, anniversaries and other memorable occasions.
          </p>
          <p className="text-sm sm:text-base text-[#665C5E] leading-relaxed">
            Designed for university students, young adults, couples, friends, and
            families across Bangladesh, every MAYARA box is prepared after your order
            is placed—so chocolates are fresh, satin bows are neatly tied, and every
            personalized note feels genuinely yours.
          </p>
          <div className="pt-2 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => navigate('shop')}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#C58B8A] text-white text-sm font-semibold hover:bg-[#A66D6C] transition-colors cursor-pointer"
            >
              <span>Explore Gifts</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => navigate('contact')}
              className="px-6 py-3 rounded-xl border border-[#C58B8A]/35 bg-white text-[#333333] text-sm font-semibold hover:bg-[#F8DCE5]/40 transition-colors cursor-pointer"
            >
              Contact MAYARA
            </button>
          </div>
        </div>

        <div className="lg:col-span-6">
          <div className="h-full min-h-[300px] rounded-2xl overflow-hidden border border-[#C58B8A]/20 bg-white shadow-xs">
            <ResilientImage
              src={ABOUT_IMAGE_URL}
              alt="Hand-tying a rose-gold satin ribbon on a cream keepsake gift box beside handwritten message cards"
              fallbackTitle="MAYARA Gift Studio Craftsmanship"
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </section>

      <section className="bg-white rounded-2xl border border-[#C58B8A]/20 p-8 sm:p-10">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div>
            <h2 className="font-display text-xl font-semibold text-[#333333] mb-2">
              01. Pre-Order Care
            </h2>
            <p className="text-sm text-[#665C5E] leading-relaxed">
              Rather than keeping pre-packed boxes sitting in storage, we craft each
              gift after order confirmation to ensure neat presentation and quality.
            </p>
          </div>
          <div>
            <h2 className="font-display text-xl font-semibold text-[#333333] mb-2">
              02. Personal Messages
            </h2>
            <p className="text-sm text-[#665C5E] leading-relaxed">
              {PROMO_BANNER_TEXT} Include your heartfelt note right inside the order
              form or via WhatsApp.
            </p>
          </div>
          <div>
            <h2 className="font-display text-xl font-semibold text-[#333333] mb-2">
              03. Honest Pricing
            </h2>
            <p className="text-sm text-[#665C5E] leading-relaxed">
              Our gift prices are clear from the start, with delivery charges calculated
              separately according to your delivery location in Bangladesh.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}

import { BRAND_NAME, BRAND_TAGLINE } from '../config/storeConfig';
import { useStore } from '../context/StoreContext';

export function Footer() {
  const { navigate, openWhatsAppComposer } = useStore();

  return (
    <footer className="bg-[#FFF9F3] border-t border-[#C58B8A]/20 mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-14">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10">
          <div className="md:col-span-2 space-y-3">
            <p className="font-display text-2xl font-semibold text-[#333333]">
              {BRAND_NAME}
            </p>
            <p className="text-sm font-medium text-[#C58B8A]">{BRAND_TAGLINE}</p>
            <p className="text-sm text-[#665C5E] max-w-md leading-relaxed">
              MAYARA is an online gift brand in Bangladesh created to make special
              moments more meaningful. Every gift box and hamper is carefully prepared
              after your order is confirmed.
            </p>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-[#333333] mb-3">Explore</h3>
            <ul className="space-y-2.5 text-sm text-[#665C5E]">
              <li>
                <button
                  type="button"
                  onClick={() => navigate('home')}
                  className="hover:text-[#333333] transition-colors cursor-pointer"
                >
                  Home
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate('shop')}
                  className="hover:text-[#333333] transition-colors cursor-pointer"
                >
                  Shop Gifts
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate('order')}
                  className="hover:text-[#333333] transition-colors cursor-pointer"
                >
                  Order Form
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate('about')}
                  className="hover:text-[#333333] transition-colors cursor-pointer"
                >
                  About Us
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate('contact')}
                  className="hover:text-[#333333] transition-colors cursor-pointer"
                >
                  Contact Us
                </button>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-[#333333] mb-3">
              Order & Delivery
            </h3>
            <ul className="space-y-2.5 text-sm text-[#665C5E]">
              <li>Pre-order / Made after Order</li>
              <li>Delivery across Bangladesh</li>
              <li>Delivery charges calculated separately</li>
              <li>
                <button
                  type="button"
                  onClick={() => openWhatsAppComposer()}
                  className="text-[#A66D6C] font-medium hover:underline cursor-pointer"
                >
                  Message via WhatsApp
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate('admin')}
                  className="hover:text-[#333333] transition-colors cursor-pointer"
                >
                  Admin Dashboard
                </button>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-[#C58B8A]/15 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#665C5E]">
          <p>© {new Date().getFullYear()} MAYARA. All rights reserved.</p>
          <p>Thoughtful gifts crafted for birthdays, friendship & special moments.</p>
        </div>
      </div>
    </footer>
  );
}

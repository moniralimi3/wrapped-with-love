import { useState } from 'react';
import { Menu, ShoppingBag, X } from 'lucide-react';
import { BRAND_NAME, PROMO_BANNER_TEXT } from '../config/storeConfig';
import { useStore } from '../context/StoreContext';
import { AppPage } from '../types/mayara';

const NAV_ITEMS: { label: string; page: AppPage }[] = [
  { label: 'Home', page: 'home' },
  { label: 'Shop', page: 'shop' },
  { label: 'Order Now', page: 'order' },
  { label: 'About Us', page: 'about' },
  { label: 'Contact Us', page: 'contact' },
  { label: 'Admin', page: 'admin' },
];

export function Header() {
  const { currentPage, navigate, cartCount } = useStore();
  const [bannerDismissed, setBannerDismissed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleNav = (page: AppPage) => {
    navigate(page);
    setMobileMenuOpen(false);
  };

  return (
    <>
      {!bannerDismissed && (
        <div className="bg-[#E9E2F5] text-[#333333] border-b border-[#C58B8A]/15">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 h-10 flex items-center justify-between gap-4 text-xs sm:text-sm font-medium">
            <div className="w-6 hidden sm:block" aria-hidden="true" />
            <p className="truncate text-center flex-1">{PROMO_BANNER_TEXT}</p>
            <button
              type="button"
              onClick={() => setBannerDismissed(true)}
              aria-label="Dismiss announcement"
              className="p-1 text-[#665C5E] hover:text-[#333333] rounded transition-colors cursor-pointer shrink-0"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      <header className="sticky top-0 z-40 bg-[#FFF9F3]/95 backdrop-blur-md border-b border-[#C58B8A]/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single-element brand wordmark */}
          <a
            href="#/"
            onClick={(e) => {
              e.preventDefault();
              handleNav('home');
            }}
            className="font-display text-2xl font-semibold tracking-tight text-[#333333] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C58B8A]"
          >
            {BRAND_NAME}
          </a>

          {/* Zone 2: Clean single-line navigation links */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-6 lg:gap-7 text-sm font-medium text-[#665C5E]"
          >
            {NAV_ITEMS.map((item) => {
              const active =
                currentPage === item.page ||
                (item.page === 'shop' && currentPage === 'product');
              return (
                <a
                  key={item.page}
                  href={`#/${item.page === 'home' ? '' : item.page}`}
                  onClick={(e) => {
                    e.preventDefault();
                    handleNav(item.page);
                  }}
                  className={`whitespace-nowrap shrink-0 py-1 transition-colors border-b-2 ${
                    active
                      ? 'text-[#333333] border-[#C58B8A]'
                      : 'border-transparent hover:text-[#333333] hover:border-[#F8DCE5]'
                  }`}
                >
                  {item.label}
                </a>
              );
            })}
          </nav>

          {/* Zone 3: Single primary action (Cart) + mobile menu toggle */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => handleNav('cart')}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#C58B8A] text-white text-sm font-medium hover:bg-[#A66D6C] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C58B8A]"
            >
              <ShoppingBag className="w-4 h-4" />
              <span>Cart</span>
              <span className="tabular-nums text-xs bg-white/20 px-1.5 py-0.5 rounded">
                {cartCount}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-expanded={mobileMenuOpen}
              aria-label="Toggle navigation menu"
              className="md:hidden p-2.5 rounded-lg text-[#333333] hover:bg-[#F8DCE5]/50 transition-colors cursor-pointer"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <nav
            aria-label="Mobile navigation"
            className="md:hidden border-t border-[#C58B8A]/15 bg-[#FFF9F3] px-4 py-4 space-y-1"
          >
            {NAV_ITEMS.map((item) => {
              const active = currentPage === item.page;
              return (
                <button
                  key={item.page}
                  type="button"
                  onClick={() => handleNav(item.page)}
                  className={`w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#F8DCE5]/60 text-[#333333]'
                      : 'text-[#665C5E] hover:bg-[#F8DCE5]/30 hover:text-[#333333]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>
        )}
      </header>
    </>
  );
}

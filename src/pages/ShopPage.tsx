import { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { ProductCard } from '../components/ProductCard';
import { useStore } from '../context/StoreContext';

export function ShopPage() {
  const { products, productsLoading } = useStore();
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');

  const categories = useMemo(() => {
    const unique = Array.from(new Set(products.map((p) => p.category)));
    return ['All', ...unique];
  }, [products]);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return products.filter((product) => {
      const matchesCategory =
        selectedCategory === 'All' || product.category === selectedCategory;
      const matchesSearch =
        !q ||
        product.name.toLowerCase().includes(q) ||
        product.description.toLowerCase().includes(q) ||
        product.occasion.toLowerCase().includes(q);
      return matchesCategory && matchesSearch;
    });
  }, [products, selectedCategory, searchQuery]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
      <div className="max-w-2xl mb-10">
        <p className="text-xs font-medium text-[#A66D6C] mb-2">
          Pre-Order Gift Catalog
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#333333] text-balance">
          Shop Thoughtful Gifts
        </h1>
        <p className="mt-3 text-sm sm:text-base text-[#665C5E] leading-relaxed">
          Choose a curated surprise box, hamper, or teddy balloon arrangement. Delivery
          charges are calculated separately at checkout.
        </p>
      </div>

      {/* Filter Tabs & Search */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-8 border-b border-[#C58B8A]/15 mb-10">
        <div
          role="tablist"
          aria-label="Filter gifts by category"
          className="flex flex-wrap items-center gap-1.5 p-1 bg-white rounded-xl border border-[#C58B8A]/20 self-start"
        >
          {categories.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3.5 py-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                  active
                    ? 'bg-[#C58B8A] text-white'
                    : 'text-[#665C5E] hover:text-[#333333] hover:bg-[#FFF9F3]'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 text-[#665C5E] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search gifts or occasions..."
            aria-label="Search gifts"
            className="w-full rounded-xl border border-[#C58B8A]/25 bg-white pl-10 pr-4 py-2.5 text-sm text-[#333333] placeholder:text-[#665C5E]/60 focus:outline-none focus:border-[#C58B8A]"
          />
        </div>
      </div>

      {productsLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
          {[1, 2, 3].map((slot) => (
            <div
              key={slot}
              className="bg-white rounded-2xl border border-[#C58B8A]/15 h-80 animate-pulse"
            />
          ))}
        </div>
      ) : filteredProducts.length === 0 ? (
        <div className="bg-white rounded-2xl border border-[#C58B8A]/20 p-12 text-center">
          <h2 className="font-display text-xl font-semibold text-[#333333] mb-2">
            No matching gifts found
          </h2>
          <p className="text-sm text-[#665C5E] mb-6">
            Try clearing your search filter or browsing all categories.
          </p>
          <button
            type="button"
            onClick={() => {
              setSelectedCategory('All');
              setSearchQuery('');
            }}
            className="px-5 py-2.5 rounded-xl bg-[#C58B8A] text-white text-sm font-medium hover:bg-[#A66D6C] transition-colors cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
          {filteredProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}

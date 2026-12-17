import { ShoppingBag } from 'lucide-react';
import { formatBDT } from '../config/storeConfig';
import { useStore } from '../context/StoreContext';
import { Product } from '../types/mayara';
import { ResilientImage } from './ResilientImage';

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const { navigate, addToCart, startDirectOrder } = useStore();

  return (
    <article className="group bg-white rounded-2xl border border-[#C58B8A]/15 overflow-hidden flex flex-col transition-transform duration-200 hover:-translate-y-0.5 hover:shadow-md">
      <button
        type="button"
        onClick={() => navigate('product', product.id)}
        className="block w-full aspect-[4/3] bg-[#FFF9F3] overflow-hidden cursor-pointer text-left focus-visible:outline-2 focus-visible:outline-[#C58B8A]"
      >
        <ResilientImage
          src={product.imageUrl}
          alt={product.name}
          fallbackTitle={product.name}
          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
        />
      </button>

      <div className="p-6 flex flex-col flex-1">
        <div className="flex items-center justify-between gap-2 text-xs text-[#665C5E] mb-2">
          <span className="truncate">{product.category}</span>
          <span aria-hidden="true">·</span>
          <span className="shrink-0">
            {product.inStock ? 'Made after Order' : 'Currently Unavailable'}
          </span>
        </div>

        <button
          type="button"
          onClick={() => navigate('product', product.id)}
          className="text-left cursor-pointer"
        >
          <h3 className="font-display text-xl font-semibold text-[#333333] group-hover:text-[#A66D6C] transition-colors leading-snug">
            {product.name}
          </h3>
        </button>

        <p className="mt-2 text-sm text-[#665C5E] leading-relaxed line-clamp-2 flex-1">
          {product.description}
        </p>

        <div className="mt-5 pt-4 border-t border-[#C58B8A]/12 flex items-baseline justify-between gap-3">
          <div>
            <span className="text-lg font-semibold text-[#333333] tabular-nums">
              {formatBDT(product.price)}
            </span>
            <span className="block text-[11px] text-[#665C5E]">
              + separate delivery charge
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              disabled={!product.inStock}
              onClick={() => addToCart(product, 1)}
              aria-label={`Add ${product.name} to cart`}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#C58B8A]/35 text-[#333333] text-xs font-medium hover:bg-[#F8DCE5]/45 transition-colors disabled:opacity-50 cursor-pointer whitespace-nowrap"
            >
              <ShoppingBag className="w-3.5 h-3.5 text-[#C58B8A]" />
              <span>Add</span>
            </button>
            <button
              type="button"
              disabled={!product.inStock}
              onClick={() => startDirectOrder(product, 1)}
              className="px-3.5 py-2 rounded-lg bg-[#C58B8A] text-white text-xs font-medium hover:bg-[#A66D6C] transition-colors disabled:opacity-50 cursor-pointer whitespace-nowrap"
            >
              Order Now
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}

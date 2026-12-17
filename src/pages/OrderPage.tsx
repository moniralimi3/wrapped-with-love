import { OrderFormSection } from '../components/OrderFormSection';

export function OrderPage() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
      <div className="max-w-2xl mb-10">
        <p className="text-xs font-medium text-[#A66D6C] mb-2">
          Pre-Order &amp; Made After Order
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#333333] text-balance">
          Complete Your Gift Order
        </h1>
        <p className="mt-3 text-sm sm:text-base text-[#665C5E] leading-relaxed">
          Provide your delivery details and personalized message below. Delivery charges
          are calculated separately from product prices.
        </p>
      </div>

      <OrderFormSection />
    </div>
  );
}

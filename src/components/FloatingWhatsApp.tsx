import { useEffect, useState } from 'react';
import { Check, Copy, ExternalLink, MessageCircle, X } from 'lucide-react';
import {
  formatBDT,
  isPlaceholderWhatsApp,
  sanitizeWhatsAppNumber,
} from '../config/storeConfig';
import { useStore } from '../context/StoreContext';

export function FloatingWhatsApp() {
  const {
    products,
    settings,
    whatsappOpen,
    whatsappPrefill,
    openWhatsAppComposer,
    closeWhatsAppComposer,
  } = useStore();

  const [selectedProductName, setSelectedProductName] = useState(
    products[0]?.name ?? 'Mini Chocolate Surprise Box'
  );
  const [quantity, setQuantity] = useState(1);
  const [personalizedMessage, setPersonalizedMessage] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (whatsappOpen) {
      setSelectedProductName(
        whatsappPrefill.productName || products[0]?.name || 'Mini Chocolate Surprise Box'
      );
      setQuantity(whatsappPrefill.quantity ?? 1);
      setPersonalizedMessage(whatsappPrefill.personalizedMessage ?? '');
      setCopied(false);
    }
  }, [whatsappOpen, whatsappPrefill, products]);

  const selectedProduct = products.find((p) => p.name === selectedProductName);
  const priceText = selectedProduct ? ` (${formatBDT(selectedProduct.price)} each)` : '';

  const composedMessage = [
    `Hello MAYARA! I would like to order:`,
    `• Product: ${selectedProductName}${priceText}`,
    `• Quantity: ${quantity}`,
    personalizedMessage.trim()
      ? `• Personalized Message: "${personalizedMessage.trim()}"`
      : `• Personalized Message: (None specified yet)`,
    ``,
    `Please share confirmation details and delivery charge for my area.`,
  ].join('\n');

  const isPlaceholder = isPlaceholderWhatsApp(settings.whatsappNumber);
  const cleanDigits = sanitizeWhatsAppNumber(settings.whatsappNumber);
  const encodedText = encodeURIComponent(composedMessage);
  const whatsappHref = isPlaceholder
    ? `https://wa.me/?text=${encodedText}`
    : `https://wa.me/${cleanDigits}?text=${encodedText}`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(composedMessage);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={() => openWhatsAppComposer()}
        aria-label="Order or inquire via WhatsApp"
        className="fixed bottom-5 right-5 z-40 inline-flex items-center gap-2.5 px-4 py-3 rounded-full bg-[#25D366] text-white text-sm font-semibold shadow-lg hover:bg-[#1FB858] transition-transform duration-150 hover:scale-[1.03] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#25D366]"
      >
        <MessageCircle className="w-5 h-5" />
        <span className="hidden sm:inline">WhatsApp Order</span>
      </button>

      {whatsappOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="whatsapp-composer-title"
          className="fixed inset-0 z-50 bg-[#333333]/45 backdrop-blur-xs flex items-end sm:items-center justify-center p-4"
        >
          <div className="bg-[#FFF9F3] w-full max-w-md rounded-2xl border border-[#C58B8A]/25 shadow-xl overflow-hidden">
            <div className="bg-[#F8DCE5]/60 px-6 py-4 flex items-center justify-between border-b border-[#C58B8A]/15">
              <div>
                <h2
                  id="whatsapp-composer-title"
                  className="font-display text-xl font-semibold text-[#333333]"
                >
                  WhatsApp Gift Order
                </h2>
                <p className="text-xs text-[#665C5E]">
                  Prepare a pre-filled message with your gift selection
                </p>
              </div>
              <button
                type="button"
                onClick={closeWhatsAppComposer}
                aria-label="Close WhatsApp composer"
                className="p-2 rounded-lg text-[#665C5E] hover:text-[#333333] hover:bg-white/60 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 space-y-4">
              {isPlaceholder && (
                <div className="rounded-xl bg-[#E9E2F5]/70 border border-[#C58B8A]/20 p-3 text-xs text-[#333333] leading-relaxed">
                  <strong>WhatsApp Number Placeholder:</strong> Currently set to{' '}
                  <code className="font-mono">{settings.whatsappNumber}</code>. Store
                  owners can set the live WhatsApp business number in{' '}
                  <strong>Admin → Settings</strong>.
                </div>
              )}

              <div>
                <label
                  htmlFor="wa-product"
                  className="block text-xs font-semibold text-[#333333] mb-1.5"
                >
                  Select Gift Product
                </label>
                <select
                  id="wa-product"
                  value={selectedProductName}
                  onChange={(e) => setSelectedProductName(e.target.value)}
                  className="w-full rounded-lg border border-[#C58B8A]/30 bg-white px-3.5 py-2.5 text-sm text-[#333333] focus:outline-none focus:border-[#C58B8A]"
                >
                  {products.map((p) => (
                    <option key={p.id} value={p.name}>
                      {p.name} — {formatBDT(p.price)}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="wa-quantity"
                  className="block text-xs font-semibold text-[#333333] mb-1.5"
                >
                  Quantity
                </label>
                <div className="inline-flex items-center rounded-lg border border-[#C58B8A]/30 bg-white">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    className="px-3.5 py-2 text-sm font-semibold text-[#333333] hover:bg-[#F8DCE5]/40 cursor-pointer"
                  >
                    −
                  </button>
                  <span
                    id="wa-quantity"
                    className="px-4 py-2 text-sm font-semibold tabular-nums text-[#333333]"
                  >
                    {quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.min(50, q + 1))}
                    className="px-3.5 py-2 text-sm font-semibold text-[#333333] hover:bg-[#F8DCE5]/40 cursor-pointer"
                  >
                    +
                  </button>
                </div>
              </div>

              <div>
                <label
                  htmlFor="wa-message"
                  className="block text-xs font-semibold text-[#333333] mb-1.5"
                >
                  Personalized Message for Card (Optional)
                </label>
                <textarea
                  id="wa-message"
                  rows={2}
                  maxLength={300}
                  value={personalizedMessage}
                  onChange={(e) => setPersonalizedMessage(e.target.value)}
                  placeholder="Write your birthday, friendship, or anniversary note..."
                  className="w-full rounded-lg border border-[#C58B8A]/30 bg-white px-3.5 py-2.5 text-sm text-[#333333] placeholder:text-[#665C5E]/60 focus:outline-none focus:border-[#C58B8A]"
                />
              </div>

              <div className="rounded-xl bg-white border border-[#C58B8A]/20 p-3.5">
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-xs font-semibold text-[#665C5E]">
                    Pre-filled Message Preview
                  </span>
                  <button
                    type="button"
                    onClick={() => void handleCopy()}
                    className="inline-flex items-center gap-1 text-xs text-[#A66D6C] hover:underline cursor-pointer"
                  >
                    {copied ? (
                      <>
                        <Check className="w-3.5 h-3.5" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Copy</span>
                      </>
                    )}
                  </button>
                </div>
                <pre className="text-xs text-[#333333] whitespace-pre-wrap font-sans leading-relaxed">
                  {composedMessage}
                </pre>
              </div>

              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#25D366] text-white text-sm font-semibold hover:bg-[#1FB858] transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                <span>
                  {isPlaceholder
                    ? 'Open WhatsApp Share Picker'
                    : 'Send Order Message on WhatsApp'}
                </span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

import { Check, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';

export function ToastBanner() {
  const { toastMessage, dismissToast, navigate } = useStore();
  if (!toastMessage) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-5 left-5 z-40 max-w-sm bg-[#333333] text-[#FFF9F3] rounded-xl px-4 py-3 shadow-lg flex items-center gap-3 text-sm"
    >
      <Check className="w-4 h-4 text-[#F8DCE5] shrink-0" />
      <span className="flex-1">{toastMessage}</span>
      <button
        type="button"
        onClick={() => {
          dismissToast();
          navigate('cart');
        }}
        className="text-xs font-semibold text-[#F8DCE5] hover:underline whitespace-nowrap cursor-pointer"
      >
        View Cart
      </button>
      <button
        type="button"
        onClick={dismissToast}
        aria-label="Close notification"
        className="p-1 text-[#FFF9F3]/70 hover:text-white cursor-pointer"
      >
        <X className="w-3.5 h-3.5" />
      </button>
    </div>
  );
}

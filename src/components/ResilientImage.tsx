import { useState } from 'react';
import { Gift } from 'lucide-react';

interface ResilientImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
}

export function ResilientImage({
  src,
  alt,
  className = '',
  fallbackTitle,
}: ResilientImageProps) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#F8DCE5] via-[#FFF9F3] to-[#E9E2F5] text-[#665C5E] p-6 text-center ${className}`}
      >
        <div className="w-12 h-12 rounded-full bg-white/80 flex items-center justify-center mb-3 shadow-xs">
          <Gift className="w-5 h-5 text-[#C58B8A]" />
        </div>
        <span className="font-display text-sm font-medium text-[#333333]">
          {fallbackTitle || alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}

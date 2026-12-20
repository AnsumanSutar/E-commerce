import { useState } from 'react';
import { Package } from 'lucide-react';

export default function ProductImage({ src, alt, className = '', imgClassName = '' }) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-stone-150 text-neutral-400 ${className}`}
      >
        <Package className="h-8 w-8 stroke-[1.5]" />
        <span className="mt-2 max-w-[80%] truncate px-2 text-center text-[11px] font-medium text-neutral-500">
          {alt}
        </span>
      </div>
    );
  }

  return (
    <div className={`overflow-hidden bg-stone-150 ${className}`}>
      <img
        src={src}
        alt={alt}
        loading="lazy"
        onError={() => setFailed(true)}
        className={`h-full w-full object-cover transition-transform duration-500 ease-out ${imgClassName}`}
      />
    </div>
  );
}

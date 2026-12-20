import { Star } from 'lucide-react';

export default function RatingStars({ rating = 0, size = 'sm', showValue = false, count = null }) {
  const sizes = {
    xs: 'h-3 w-3',
    sm: 'h-3.5 w-3.5',
    md: 'h-4 w-4',
    lg: 'h-5 w-5',
  };
  const iconClass = sizes[size] || sizes.sm;

  return (
    <div className="inline-flex items-center gap-1.5">
      <div className="flex items-center gap-0.5" aria-label={`Rated ${rating} out of 5`}>
        {[1, 2, 3, 4, 5].map((star) => {
          const filled = rating >= star - 0.25;
          const partial = !filled && rating >= star - 0.75;
          return (
            <span key={star} className="relative inline-block">
              <Star className={`${iconClass} fill-neutral-200 text-neutral-200`} />
              {(filled || partial) && (
                <span
                  className="absolute inset-0 overflow-hidden"
                  style={{ width: filled ? '100%' : '50%' }}
                >
                  <Star className={`${iconClass} fill-amber-400 text-amber-400`} />
                </span>
              )}
            </span>
          );
        })}
      </div>
      {showValue && (
        <span className="text-xs font-semibold text-ink">{Number(rating).toFixed(1)}</span>
      )}
      {count !== null && (
        <span className="text-xs text-neutral-500">({count})</span>
      )}
    </div>
  );
}

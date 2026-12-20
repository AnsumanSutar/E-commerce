import { Link } from 'react-router-dom';
import { Heart, ShoppingBag } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { formatCurrency } from '../lib/format';
import RatingStars from './RatingStars';
import ProductImage from './ProductImage';

export default function ProductCard({ product }) {
  const { addItem } = useCart();
  const { isWishlisted, toggleWishlist } = useWishlist();
  const wishlisted = isWishlisted(product._id);

  const discountPct =
    product.compareAtPrice && product.compareAtPrice > product.price
      ? Math.round(((product.compareAtPrice - product.price) / product.compareAtPrice) * 100)
      : 0;

  return (
    <article className="group flex flex-col">
      <div className="relative overflow-hidden rounded-2xl bg-stone-150 aspect-[4/5]">
        <Link to={`/product/${product.slug}`} className="block h-full w-full">
          <ProductImage
            src={product.images?.[0]}
            alt={product.name}
            className="h-full w-full"
            imgClassName="group-hover:scale-105"
          />
        </Link>

        {/* Badges */}
        <div className="pointer-events-none absolute left-3 top-3 flex flex-col gap-1.5">
          {discountPct > 0 && (
            <span className="rounded-full bg-accent px-2.5 py-0.5 text-[11px] font-semibold text-white shadow-sm">
              -{discountPct}%
            </span>
          )}
          {product.isNewArrival && discountPct === 0 && (
            <span className="rounded-full bg-ink px-2.5 py-0.5 text-[11px] font-semibold text-white shadow-sm">
              New
            </span>
          )}
          {product.stock === 0 && (
            <span className="rounded-full bg-neutral-900/80 px-2.5 py-0.5 text-[11px] font-semibold text-white">
              Sold Out
            </span>
          )}
          {product.stock > 0 && product.stock <= 7 && (
            <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-semibold text-amber-800">
              Only {product.stock} left
            </span>
          )}
        </div>

        {/* Wishlist Button */}
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            toggleWishlist(product);
          }}
          aria-label={wishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
          className={`absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 backdrop-blur-sm transition-all duration-200 hover:bg-white hover:scale-105 shadow-sm ${
            wishlisted ? 'text-rose-500' : 'text-neutral-600 hover:text-ink'
          }`}
        >
          <Heart className={`h-4 w-4 ${wishlisted ? 'fill-rose-500' : ''}`} />
        </button>

        {/* Quick Add */}
        <div className="absolute inset-x-3 bottom-3 translate-y-2 opacity-0 transition-all duration-200 group-hover:translate-y-0 group-hover:opacity-100">
          <button
            type="button"
            disabled={product.stock < 1}
            onClick={(e) => {
              e.preventDefault();
              addItem(product, 1, product.variantOptions?.[0] || '');
            }}
            className="flex w-full items-center justify-center gap-2 rounded-full bg-ink/95 py-2.5 text-xs font-semibold text-white backdrop-blur-sm transition hover:bg-ink disabled:cursor-not-allowed disabled:bg-neutral-400"
          >
            <ShoppingBag className="h-3.5 w-3.5" />
            {product.stock < 1 ? 'Out of Stock' : 'Quick Add'}
          </button>
        </div>
      </div>

      {/* Product Info */}
      <div className="mt-3.5 flex flex-1 flex-col">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] font-medium uppercase tracking-wider text-neutral-400">
            {product.brand}
          </span>
          <RatingStars rating={product.rating} size="xs" count={product.numReviews || null} />
        </div>

        <Link
          to={`/product/${product.slug}`}
          className="mt-1 line-clamp-1 text-sm font-semibold text-ink transition hover:text-accent"
        >
          {product.name}
        </Link>

        <div className="mt-1.5 flex items-baseline gap-2">
          <span className="text-sm font-bold text-ink">{formatCurrency(product.price)}</span>
          {product.compareAtPrice && product.compareAtPrice > product.price && (
            <span className="text-xs text-neutral-400 line-through">
              {formatCurrency(product.compareAtPrice)}
            </span>
          )}
        </div>
      </div>
    </article>
  );
}

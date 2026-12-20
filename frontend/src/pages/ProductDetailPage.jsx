import { useEffect, useState, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  Heart,
  ShoppingBag,
  Minus,
  Plus,
  Truck,
  ShieldCheck,
  RotateCcw,
  CheckCircle2,
  Star,
  Trash2,
  ChevronRight,
} from 'lucide-react';
import api from '../lib/api';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { formatCurrency, formatDate } from '../lib/format';
import RatingStars from '../components/RatingStars';
import ProductImage from '../components/ProductImage';
import ProductCard from '../components/ProductCard';

export default function ProductDetailPage() {
  const { idOrSlug } = useParams();
  const { user, isAdmin } = useAuth();
  const { addItem } = useCart();
  const { isWishlisted, toggleWishlist } = useWishlist();
  const { showToast } = useToast();

  const [product, setProduct] = useState(null);
  const [related, setRelated] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [distribution, setDistribution] = useState({ 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [selectedImage, setSelectedImage] = useState(0);
  const [selectedVariant, setSelectedVariant] = useState('');
  const [quantity, setQuantity] = useState(1);

  // Review form state
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewTitle, setReviewTitle] = useState('');
  const [reviewComment, setReviewComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  const loadReviews = useCallback(async (productId) => {
    try {
      const { data } = await api.get(`/reviews/product/${productId}`);
      setReviews(data.reviews || []);
      setDistribution(data.distribution || { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 });
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    setSelectedImage(0);
    setQuantity(1);

    api
      .get(`/products/${idOrSlug}`)
      .then(({ data }) => {
        if (!active) return;
        setProduct(data.product);
        setRelated(data.related || []);
        setSelectedVariant(data.product.variantOptions?.[0] || '');
        loadReviews(data.product._id);
      })
      .catch((err) => {
        if (active) setError(err.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [idOrSlug, loadReviews]);

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!user) {
      showToast('Please sign in to write a review.', 'info');
      return;
    }
    setSubmittingReview(true);
    try {
      const { data } = await api.post(`/reviews/product/${product._id}`, {
        rating: reviewRating,
        title: reviewTitle,
        comment: reviewComment,
      });
      setProduct((prev) => ({ ...prev, ...data.productRating }));
      setReviewTitle('');
      setReviewComment('');
      await loadReviews(product._id);
      showToast('Thank you! Your review has been published.');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSubmittingReview(false);
    }
  };

  const handleDeleteReview = async (reviewId) => {
    try {
      const { data } = await api.delete(`/reviews/${reviewId}`);
      setProduct((prev) => ({ ...prev, ...data.productRating }));
      await loadReviews(product._id);
      showToast('Review deleted.', 'info');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  if (loading) {
    return (
      <div className="container-page py-12">
        <div className="grid gap-12 lg:grid-cols-12 animate-pulse">
          <div className="lg:col-span-6 aspect-square rounded-3xl bg-neutral-200/70" />
          <div className="lg:col-span-6 space-y-4">
            <div className="h-4 w-24 rounded bg-neutral-200" />
            <div className="h-10 w-3/4 rounded bg-neutral-200" />
            <div className="h-6 w-1/4 rounded bg-neutral-200" />
            <div className="h-24 w-full rounded bg-neutral-200" />
          </div>
        </div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="container-page py-20 text-center">
        <h2 className="text-2xl font-bold text-ink">Product not found</h2>
        <p className="mt-2 text-sm text-neutral-500">{error || 'This item may have been removed.'}</p>
        <Link to="/shop" className="btn-primary mt-6">
          Back to Shop
        </Link>
      </div>
    );
  }

  const wishlisted = isWishlisted(product._id);
  const discountPct =
    product.compareAtPrice && product.compareAtPrice > product.price
      ? Math.round(((product.compareAtPrice - product.price) / product.compareAtPrice) * 100)
      : 0;

  return (
    <div className="container-page py-8">
      {/* Breadcrumb */}
      <nav className="mb-8 flex items-center gap-2 text-xs text-neutral-500">
        <Link to="/" className="hover:text-ink">Home</Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <Link to="/shop" className="hover:text-ink">Shop</Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <Link
          to={`/shop?category=${encodeURIComponent(product.category)}`}
          className="hover:text-ink"
        >
          {product.category}
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="truncate font-medium text-ink">{product.name}</span>
      </nav>

      {/* Main Product Area */}
      <div className="grid gap-10 lg:grid-cols-12 lg:gap-14">
        {/* Gallery */}
        <div className="lg:col-span-6">
          <div className="overflow-hidden rounded-3xl bg-stone-150 aspect-square">
            <ProductImage
              src={product.images?.[selectedImage] || product.images?.[0]}
              alt={product.name}
              className="h-full w-full"
            />
          </div>
          {product.images?.length > 1 && (
            <div className="mt-4 flex gap-3">
              {product.images.map((img, i) => (
                <button
                  key={img + i}
                  type="button"
                  onClick={() => setSelectedImage(i)}
                  className={`h-20 w-20 overflow-hidden rounded-xl border-2 transition ${
                    selectedImage === i ? 'border-ink' : 'border-transparent opacity-70 hover:opacity-100'
                  }`}
                >
                  <ProductImage src={img} alt={`${product.name} ${i + 1}`} className="h-full w-full" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Details */}
        <div className="flex flex-col lg:col-span-6">
          <div className="flex items-center gap-3">
            <span className="rounded-full bg-stone-150 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-neutral-600">
              {product.brand}
            </span>
            <span className="text-xs text-neutral-400">SKU: {product.sku}</span>
          </div>

          <h1 className="mt-4 text-3xl font-bold tracking-tight text-ink sm:text-4xl">
            {product.name}
          </h1>

          <div className="mt-3 flex flex-wrap items-center gap-4">
            <RatingStars
              rating={product.rating}
              size="md"
              showValue
              count={reviews.length || product.numReviews}
            />
            <span
              className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                product.stock > 7
                  ? 'bg-emerald-50 text-emerald-700'
                  : product.stock > 0
                    ? 'bg-amber-50 text-amber-700'
                    : 'bg-rose-50 text-rose-700'
              }`}
            >
              {product.stock > 7
                ? 'In Stock'
                : product.stock > 0
                  ? `Only ${product.stock} left`
                  : 'Out of Stock'}
            </span>
          </div>

          {/* Price */}
          <div className="mt-6 flex items-baseline gap-3">
            <span className="text-3xl font-bold text-ink">{formatCurrency(product.price)}</span>
            {product.compareAtPrice && product.compareAtPrice > product.price && (
              <>
                <span className="text-lg text-neutral-400 line-through">
                  {formatCurrency(product.compareAtPrice)}
                </span>
                <span className="rounded-full bg-accent-soft px-2.5 py-0.5 text-xs font-bold text-accent">
                  Save {discountPct}%
                </span>
              </>
            )}
          </div>

          <p className="mt-5 text-sm leading-relaxed text-neutral-600">{product.description}</p>

          {/* Variant Selector */}
          {product.variantOptions?.length > 0 && (
            <div className="mt-7">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
                  {product.variantLabel || 'Option'}:{' '}
                  <strong className="text-ink">{selectedVariant}</strong>
                </span>
              </div>
              <div className="mt-3 flex flex-wrap gap-2.5">
                {product.variantOptions.map((option) => (
                  <button
                    key={option}
                    type="button"
                    onClick={() => setSelectedVariant(option)}
                    className={`rounded-full border px-4 py-2 text-xs font-semibold transition ${
                      selectedVariant === option
                        ? 'border-ink bg-ink text-white'
                        : 'border-neutral-200 bg-white text-neutral-700 hover:border-ink'
                    }`}
                  >
                    {option}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Quantity + Add to Bag */}
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <div className="flex h-12 items-center rounded-full border border-neutral-200 bg-white px-2">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="flex h-8 w-8 items-center justify-center rounded-full text-neutral-600 hover:bg-neutral-100"
                aria-label="Decrease quantity"
              >
                <Minus className="h-3.5 w-3.5" />
              </button>
              <span className="min-w-[36px] text-center text-sm font-bold">{quantity}</span>
              <button
                type="button"
                disabled={quantity >= product.stock}
                onClick={() => setQuantity((q) => Math.min(product.stock, q + 1))}
                className="flex h-8 w-8 items-center justify-center rounded-full text-neutral-600 hover:bg-neutral-100 disabled:opacity-40"
                aria-label="Increase quantity"
              >
                <Plus className="h-3.5 w-3.5" />
              </button>
            </div>

            <button
              type="button"
              disabled={product.stock < 1}
              onClick={() => addItem(product, quantity, selectedVariant)}
              className="btn-primary h-12 flex-1 min-w-[200px]"
            >
              <ShoppingBag className="h-4 w-4" />
              {product.stock < 1
                ? 'Out of Stock'
                : `Add to Bag — ${formatCurrency(product.price * quantity)}`}
            </button>

            <button
              type="button"
              onClick={() => toggleWishlist(product)}
              aria-label="Save to wishlist"
              className={`flex h-12 w-12 items-center justify-center rounded-full border transition ${
                wishlisted
                  ? 'border-rose-200 bg-rose-50 text-rose-500'
                  : 'border-neutral-200 bg-white text-neutral-600 hover:border-ink hover:text-ink'
              }`}
            >
              <Heart className={`h-5 w-5 ${wishlisted ? 'fill-rose-500' : ''}`} />
            </button>
          </div>

          {/* Trust Bar */}
          <div className="mt-8 grid grid-cols-3 gap-3 rounded-2xl border border-neutral-200/80 bg-white p-4">
            {[
              { icon: Truck, text: 'Free over $100' },
              { icon: ShieldCheck, text: '2-Year Warranty' },
              { icon: RotateCcw, text: '30-Day Returns' },
            ].map(({ icon: Icon, text }) => (
              <div key={text} className="flex flex-col items-center gap-1.5 text-center">
                <Icon className="h-4 w-4 text-accent" />
                <span className="text-[11px] font-medium text-neutral-600">{text}</span>
              </div>
            ))}
          </div>

          {/* Specifications */}
          {product.specs?.length > 0 && (
            <div className="mt-8 border-t border-neutral-200 pt-6">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
                Specifications
              </h3>
              <dl className="mt-4 divide-y divide-neutral-100 rounded-2xl border border-neutral-200/70 bg-white px-5">
                {product.specs.map((spec) => (
                  <div key={spec.key} className="flex items-center justify-between py-3 text-sm">
                    <dt className="text-neutral-500">{spec.key}</dt>
                    <dd className="font-medium text-ink text-right">{spec.value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          )}
        </div>
      </div>

      {/* Reviews Section */}
      <section className="mt-20 border-t border-neutral-200 pt-14" id="reviews">
        <div className="grid gap-12 lg:grid-cols-12">
          {/* Summary + Form */}
          <div className="lg:col-span-4 space-y-6">
            <div>
              <h2 className="text-2xl font-bold text-ink">Customer Reviews</h2>
              <div className="mt-3 flex items-center gap-3">
                <span className="text-4xl font-bold text-ink">
                  {Number(product.rating || 0).toFixed(1)}
                </span>
                <div>
                  <RatingStars rating={product.rating} size="md" />
                  <p className="mt-1 text-xs text-neutral-500">
                    Based on {reviews.length} {reviews.length === 1 ? 'review' : 'reviews'}
                  </p>
                </div>
              </div>

              {/* Distribution Bars */}
              <div className="mt-5 space-y-2">
                {[5, 4, 3, 2, 1].map((star) => {
                  const count = distribution[star] || 0;
                  const pct = reviews.length ? Math.round((count / reviews.length) * 100) : 0;
                  return (
                    <div key={star} className="flex items-center gap-3 text-xs">
                      <span className="w-8 font-medium text-neutral-600">{star} ★</span>
                      <div className="h-2 flex-1 overflow-hidden rounded-full bg-neutral-200/80">
                        <div
                          className="h-full rounded-full bg-amber-400 transition-all duration-300"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                      <span className="w-6 text-right text-neutral-500">{count}</span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Write Review Form */}
            <form onSubmit={handleReviewSubmit} className="card p-5 space-y-4">
              <h3 className="text-sm font-bold text-ink">Write a Review</h3>
              {!user ? (
                <p className="text-xs text-neutral-500">
                  <Link to="/login" className="font-semibold text-accent hover:underline">
                    Sign in
                  </Link>{' '}
                  to share your experience with this product.
                </p>
              ) : (
                <>
                  <div>
                    <span className="label-text">Rating</span>
                    <div className="flex gap-1">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          type="button"
                          onClick={() => setReviewRating(star)}
                          className="p-0.5 transition hover:scale-110"
                        >
                          <Star
                            className={`h-6 w-6 ${
                              star <= reviewRating
                                ? 'fill-amber-400 text-amber-400'
                                : 'fill-neutral-200 text-neutral-200'
                            }`}
                          />
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <label className="label-text">Headline</label>
                    <input
                      required
                      type="text"
                      value={reviewTitle}
                      onChange={(e) => setReviewTitle(e.target.value)}
                      placeholder="Summarize your thoughts"
                      className="input-field"
                    />
                  </div>
                  <div>
                    <label className="label-text">Review</label>
                    <textarea
                      required
                      rows={3}
                      value={reviewComment}
                      onChange={(e) => setReviewComment(e.target.value)}
                      placeholder="How does it feel, sound, or fit?"
                      className="input-field resize-none"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={submittingReview}
                    className="btn-primary w-full py-2.5 text-xs"
                  >
                    {submittingReview ? 'Publishing...' : 'Publish Review'}
                  </button>
                </>
              )}
            </form>
          </div>

          {/* Review List */}
          <div className="lg:col-span-8">
            {reviews.length === 0 ? (
              <div className="rounded-3xl border border-dashed border-neutral-300 bg-white/60 p-12 text-center">
                <p className="text-sm font-medium text-neutral-600">
                  No reviews yet. Be the first to review {product.name}.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {reviews.map((rev) => {
                  const canDelete =
                    user && (String(user._id) === String(rev.user?._id) || isAdmin);
                  return (
                    <article key={rev._id} className="card p-6">
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <div className="flex flex-wrap items-center gap-2.5">
                            <span className="text-sm font-bold text-ink">
                              {rev.user?.name || 'Customer'}
                            </span>
                            {rev.verifiedPurchase && (
                              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700">
                                <CheckCircle2 className="h-3 w-3" /> Verified Buyer
                              </span>
                            )}
                          </div>
                          <div className="mt-1.5 flex items-center gap-3">
                            <RatingStars rating={rev.rating} size="xs" />
                            <span className="text-xs text-neutral-400">
                              {formatDate(rev.createdAt)}
                            </span>
                          </div>
                        </div>

                        {canDelete && (
                          <button
                            type="button"
                            onClick={() => handleDeleteReview(rev._id)}
                            className="rounded-full p-1.5 text-neutral-400 transition hover:bg-rose-50 hover:text-rose-500"
                            aria-label="Delete review"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        )}
                      </div>

                      <h4 className="mt-3 text-sm font-semibold text-ink">{rev.title}</h4>
                      <p className="mt-1.5 text-sm leading-relaxed text-neutral-600">
                        {rev.comment}
                      </p>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Related Products */}
      {related.length > 0 && (
        <section className="mt-20 border-t border-neutral-200 pt-14">
          <h2 className="text-2xl font-bold text-ink">You May Also Like</h2>
          <div className="mt-7 grid grid-cols-2 gap-x-5 gap-y-10 lg:grid-cols-4">
            {related.map((p) => (
              <ProductCard key={p._id} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

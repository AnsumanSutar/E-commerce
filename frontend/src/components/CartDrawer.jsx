import { Link, useNavigate } from 'react-router-dom';
import { X, Plus, Minus, Trash2, ShoppingBag, Truck, ArrowRight } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { formatCurrency, FREE_SHIPPING_THRESHOLD } from '../lib/format';
import ProductImage from './ProductImage';

export default function CartDrawer() {
  const {
    items,
    drawerOpen,
    setDrawerOpen,
    subtotal,
    freeShippingRemaining,
    updateQuantity,
    removeItem,
  } = useCart();
  const navigate = useNavigate();

  if (!drawerOpen) return null;

  const progressPct = Math.min(100, (subtotal / FREE_SHIPPING_THRESHOLD) * 100);

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-ink/40 backdrop-blur-[2px] transition-opacity"
        onClick={() => setDrawerOpen(false)}
      />

      {/* Drawer panel */}
      <aside className="animate-slide-in-right relative z-10 flex h-full w-full max-w-md flex-col bg-white shadow-drawer">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-neutral-200 px-6 py-4">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="h-5 w-5 text-ink" />
            <h2 className="text-base font-semibold text-ink">
              Your Bag ({items.reduce((s, i) => s + i.quantity, 0)})
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setDrawerOpen(false)}
            className="rounded-full p-2 text-neutral-500 transition hover:bg-neutral-100 hover:text-ink"
            aria-label="Close bag"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Free Shipping Progress */}
        {items.length > 0 && (
          <div className="border-b border-neutral-100 bg-canvas px-6 py-3">
            <div className="flex items-center gap-2 text-xs font-medium text-neutral-700">
              <Truck className="h-4 w-4 text-accent" />
              {freeShippingRemaining === 0 ? (
                <span>You unlocked <strong className="text-accent">free express shipping!</strong></span>
              ) : (
                <span>
                  Add <strong>{formatCurrency(freeShippingRemaining)}</strong> more for free shipping
                </span>
              )}
            </div>
            <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-neutral-200">
              <div
                className="h-full rounded-full bg-accent transition-all duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>
        )}

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-6 py-5">
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-stone-150 text-neutral-400">
                <ShoppingBag className="h-7 w-7 stroke-[1.5]" />
              </div>
              <p className="text-base font-semibold text-ink">Your bag is empty</p>
              <p className="mt-1 max-w-xs text-sm text-neutral-500">
                Explore our curated collection of everyday essentials.
              </p>
              <button
                type="button"
                onClick={() => {
                  setDrawerOpen(false);
                  navigate('/shop');
                }}
                className="btn-primary mt-6"
              >
                Start Shopping
              </button>
            </div>
          ) : (
            <ul className="space-y-5">
              {items.map((item) => (
                <li
                  key={`${item.product._id}-${item.variant}`}
                  className="flex gap-4 border-b border-neutral-100 pb-5 last:border-0"
                >
                  <Link
                    to={`/product/${item.product.slug}`}
                    onClick={() => setDrawerOpen(false)}
                    className="h-24 w-20 shrink-0 overflow-hidden rounded-xl bg-stone-150"
                  >
                    <ProductImage
                      src={item.product.images?.[0]}
                      alt={item.product.name}
                      className="h-full w-full"
                    />
                  </Link>

                  <div className="flex flex-1 flex-col">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <Link
                          to={`/product/${item.product.slug}`}
                          onClick={() => setDrawerOpen(false)}
                          className="line-clamp-1 text-sm font-semibold text-ink hover:text-accent"
                        >
                          {item.product.name}
                        </Link>
                        {item.variant && (
                          <p className="mt-0.5 text-xs text-neutral-500">{item.variant}</p>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => removeItem(item.product._id, item.variant)}
                        className="rounded-full p-1 text-neutral-400 transition hover:bg-rose-50 hover:text-rose-500"
                        aria-label="Remove item"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    <div className="mt-auto flex items-center justify-between pt-3">
                      <div className="flex items-center rounded-full border border-neutral-200 bg-white">
                        <button
                          type="button"
                          onClick={() =>
                            updateQuantity(item.product._id, item.variant, item.quantity - 1)
                          }
                          className="px-2.5 py-1 text-neutral-600 hover:text-ink"
                          aria-label="Decrease quantity"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="min-w-[24px] text-center text-xs font-semibold">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          disabled={item.quantity >= item.product.stock}
                          onClick={() =>
                            updateQuantity(item.product._id, item.variant, item.quantity + 1)
                          }
                          className="px-2.5 py-1 text-neutral-600 hover:text-ink disabled:opacity-40"
                          aria-label="Increase quantity"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>

                      <span className="text-sm font-bold text-ink">
                        {formatCurrency(item.product.price * item.quantity)}
                      </span>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Footer */}
        {items.length > 0 && (
          <div className="border-t border-neutral-200 bg-canvas px-6 py-5">
            <div className="flex items-center justify-between text-sm">
              <span className="text-neutral-600">Subtotal</span>
              <span className="text-lg font-bold text-ink">{formatCurrency(subtotal)}</span>
            </div>
            <p className="mt-1 text-xs text-neutral-500">
              Taxes and shipping calculated at checkout.
            </p>
            <div className="mt-4 flex flex-col gap-2">
              <button
                type="button"
                onClick={() => {
                  setDrawerOpen(false);
                  navigate('/checkout');
                }}
                className="btn-primary w-full"
              >
                Checkout <ArrowRight className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => {
                  setDrawerOpen(false);
                  navigate('/cart');
                }}
                className="btn-secondary w-full py-2.5 text-xs"
              >
                View Full Bag
              </button>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}

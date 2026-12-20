import { Link } from 'react-router-dom';
import { Trash2, Plus, Minus, ShoppingBag, ArrowRight, Truck } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { formatCurrency, FREE_SHIPPING_THRESHOLD } from '../lib/format';
import ProductImage from '../components/ProductImage';
import EmptyState from '../components/EmptyState';

export default function CartPage() {
  const {
    items,
    subtotal,
    shippingFee,
    tax,
    total,
    freeShippingRemaining,
    updateQuantity,
    removeItem,
    clearCart,
  } = useCart();

  if (items.length === 0) {
    return (
      <div className="container-page py-16">
        <EmptyState
          icon={ShoppingBag}
          title="Your shopping bag is empty"
          description="Looks like you have not added any items yet. Explore our latest essentials."
          actionLabel="Browse Products"
          actionTo="/shop"
        />
      </div>
    );
  }

  const progressPct = Math.min(100, (subtotal / FREE_SHIPPING_THRESHOLD) * 100);

  return (
    <div className="container-page py-10">
      <div className="flex items-end justify-between border-b border-neutral-200 pb-5">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-ink">Shopping Bag</h1>
          <p className="mt-1 text-sm text-neutral-500">
            {items.reduce((s, i) => s + i.quantity, 0)} item(s) in your bag
          </p>
        </div>
        <button
          type="button"
          onClick={clearCart}
          className="text-xs font-semibold text-neutral-500 hover:text-rose-600"
        >
          Clear bag
        </button>
      </div>

      <div className="mt-8 grid gap-10 lg:grid-cols-12">
        {/* Items */}
        <div className="lg:col-span-8 space-y-4">
          {/* Free shipping bar */}
          <div className="rounded-2xl border border-neutral-200/70 bg-white px-5 py-4">
            <div className="flex items-center gap-2 text-xs font-medium text-neutral-700">
              <Truck className="h-4 w-4 text-accent" />
              {freeShippingRemaining === 0 ? (
                <span>You qualify for <strong className="text-accent">Free Express Shipping!</strong></span>
              ) : (
                <span>
                  Add <strong>{formatCurrency(freeShippingRemaining)}</strong> more to unlock free express shipping
                </span>
              )}
            </div>
            <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-neutral-200">
              <div
                className="h-full rounded-full bg-accent transition-all duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>

          {items.map((item) => (
            <div
              key={`${item.product._id}-${item.variant}`}
              className="card flex gap-5 p-4 sm:p-5"
            >
              <Link
                to={`/product/${item.product.slug}`}
                className="h-28 w-24 shrink-0 overflow-hidden rounded-xl bg-stone-150 sm:h-32 sm:w-28"
              >
                <ProductImage
                  src={item.product.images?.[0]}
                  alt={item.product.name}
                  className="h-full w-full"
                />
              </Link>

              <div className="flex flex-1 flex-col">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-neutral-400">
                      {item.product.brand}
                    </span>
                    <Link
                      to={`/product/${item.product.slug}`}
                      className="mt-0.5 block text-base font-semibold text-ink hover:text-accent"
                    >
                      {item.product.name}
                    </Link>
                    {item.variant && (
                      <p className="mt-0.5 text-xs text-neutral-500">Option: {item.variant}</p>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => removeItem(item.product._id, item.variant)}
                    className="rounded-full p-2 text-neutral-400 transition hover:bg-rose-50 hover:text-rose-500"
                    aria-label="Remove item"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>

                <div className="mt-auto flex items-center justify-between pt-4">
                  <div className="flex items-center rounded-full border border-neutral-200 bg-white">
                    <button
                      type="button"
                      onClick={() =>
                        updateQuantity(item.product._id, item.variant, item.quantity - 1)
                      }
                      className="px-3 py-1.5 text-neutral-600 hover:text-ink"
                    >
                      <Minus className="h-3.5 w-3.5" />
                    </button>
                    <span className="min-w-[28px] text-center text-sm font-semibold">
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      disabled={item.quantity >= item.product.stock}
                      onClick={() =>
                        updateQuantity(item.product._id, item.variant, item.quantity + 1)
                      }
                      className="px-3 py-1.5 text-neutral-600 hover:text-ink disabled:opacity-40"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <div className="text-right">
                    <p className="text-base font-bold text-ink">
                      {formatCurrency(item.product.price * item.quantity)}
                    </p>
                    {item.quantity > 1 && (
                      <p className="text-[11px] text-neutral-400">
                        {formatCurrency(item.product.price)} each
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Summary */}
        <div className="lg:col-span-4">
          <div className="card sticky top-28 p-6">
            <h2 className="text-lg font-bold text-ink">Order Summary</h2>
            <dl className="mt-5 space-y-3 text-sm">
              <div className="flex justify-between text-neutral-600">
                <dt>Subtotal</dt>
                <dd className="font-semibold text-ink">{formatCurrency(subtotal)}</dd>
              </div>
              <div className="flex justify-between text-neutral-600">
                <dt>Shipping</dt>
                <dd className="font-semibold text-ink">
                  {shippingFee === 0 ? (
                    <span className="text-accent">Free</span>
                  ) : (
                    formatCurrency(shippingFee)
                  )}
                </dd>
              </div>
              <div className="flex justify-between text-neutral-600">
                <dt>Estimated Tax (8%)</dt>
                <dd className="font-semibold text-ink">{formatCurrency(tax)}</dd>
              </div>
              <div className="flex justify-between border-t border-neutral-200 pt-3 text-base">
                <dt className="font-bold text-ink">Total</dt>
                <dd className="text-xl font-bold text-ink">{formatCurrency(total)}</dd>
              </div>
            </dl>

            <Link to="/checkout" className="btn-primary mt-6 w-full">
              Proceed to Checkout <ArrowRight className="h-4 w-4" />
            </Link>
            <Link to="/shop" className="btn-secondary mt-2.5 w-full py-2.5 text-xs">
              Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

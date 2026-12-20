import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  CreditCard,
  Smartphone,
  Banknote,
  Lock,
  CheckCircle2,
  MapPin,
  ShieldCheck,
} from 'lucide-react';
import api from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import { formatCurrency } from '../lib/format';
import ProductImage from '../components/ProductImage';

export default function CheckoutPage() {
  const { user } = useAuth();
  const { items, subtotal, shippingFee, tax, total, clearCart } = useCart();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [shipping, setShipping] = useState({
    fullName: user?.name || '',
    phone: user?.phone || '',
    street: '',
    city: '',
    state: '',
    postalCode: '',
    country: 'United States',
  });
  const [paymentMethod, setPaymentMethod] = useState('card');
  const [cardNumber, setCardNumber] = useState('4242 •••• •••• 4242');
  const [cardExpiry, setCardExpiry] = useState('08/29');
  const [cardCvc, setCardCvc] = useState('842');
  const [upiId, setUpiId] = useState('demo@kova');
  const [notes, setNotes] = useState('');
  const [placing, setPlacing] = useState(false);

  useEffect(() => {
    const def = user?.savedAddresses?.find((a) => a.isDefault) || user?.savedAddresses?.[0];
    if (def) {
      setShipping({
        fullName: def.fullName || user.name || '',
        phone: def.phone || user.phone || '',
        street: def.street || '',
        city: def.city || '',
        state: def.state || '',
        postalCode: def.postalCode || '',
        country: def.country || 'United States',
      });
    }
  }, [user]);

  if (items.length === 0) {
    return (
      <div className="container-page py-20 text-center">
        <h2 className="text-2xl font-bold text-ink">No items to check out</h2>
        <p className="mt-2 text-sm text-neutral-500">Add something to your bag before checking out.</p>
        <Link to="/shop" className="btn-primary mt-6">
          Browse Catalog
        </Link>
      </div>
    );
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setPlacing(true);
    try {
      const payload = {
        items: items.map((i) => ({
          productId: i.product._id,
          quantity: i.quantity,
          variant: i.variant || '',
        })),
        shippingAddress: shipping,
        paymentMethod,
        paymentMeta: {
          last4: cardNumber.replace(/\D/g, '').slice(-4) || '4242',
          upiId,
        },
        notes,
      };
      const { data } = await api.post('/orders', payload);
      await clearCart();
      showToast(`Order ${data.order.orderNumber} placed!`);
      navigate(`/orders/${data.order._id}/confirmation`, { state: { order: data.order } });
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setPlacing(false);
    }
  };

  return (
    <div className="container-page py-10">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-neutral-200 pb-5">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-ink">Checkout</h1>
          <p className="mt-1 text-sm text-neutral-500">
            Simulated demo checkout — no real card will be charged.
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
          <Lock className="h-3.5 w-3.5" /> Secure Demo Mode
        </span>
      </div>

      <form onSubmit={handleSubmit} className="grid gap-10 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-7">
          {/* Shipping Address */}
          <section className="card p-6">
            <div className="mb-5 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <MapPin className="h-5 w-5 text-accent" />
                <h2 className="text-lg font-bold text-ink">Shipping Address</h2>
              </div>
              {user?.savedAddresses?.length > 0 && (
                <select
                  onChange={(e) => {
                    const addr = user.savedAddresses.find((a) => a._id === e.target.value);
                    if (addr) {
                      setShipping({
                        fullName: addr.fullName,
                        phone: addr.phone,
                        street: addr.street,
                        city: addr.city,
                        state: addr.state,
                        postalCode: addr.postalCode,
                        country: addr.country || 'United States',
                      });
                    }
                  }}
                  defaultValue=""
                  className="rounded-full border border-neutral-200 bg-white px-3 py-1 text-xs font-medium text-neutral-700"
                >
                  <option value="" disabled>Use saved address</option>
                  {user.savedAddresses.map((a) => (
                    <option key={a._id} value={a._id}>
                      {a.label} — {a.city}
                    </option>
                  ))}
                </select>
              )}
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="label-text">Full Name *</label>
                <input
                  required
                  type="text"
                  value={shipping.fullName}
                  onChange={(e) => setShipping({ ...shipping, fullName: e.target.value })}
                  className="input-field"
                />
              </div>
              <div>
                <label className="label-text">Phone Number *</label>
                <input
                  required
                  type="tel"
                  value={shipping.phone}
                  onChange={(e) => setShipping({ ...shipping, phone: e.target.value })}
                  placeholder="+1 (555) 000-0000"
                  className="input-field"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="label-text">Street Address *</label>
                <input
                  required
                  type="text"
                  value={shipping.street}
                  onChange={(e) => setShipping({ ...shipping, street: e.target.value })}
                  placeholder="123 Main St, Apt 4B"
                  className="input-field"
                />
              </div>
              <div>
                <label className="label-text">City *</label>
                <input
                  required
                  type="text"
                  value={shipping.city}
                  onChange={(e) => setShipping({ ...shipping, city: e.target.value })}
                  className="input-field"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="label-text">State *</label>
                  <input
                    required
                    type="text"
                    value={shipping.state}
                    onChange={(e) => setShipping({ ...shipping, state: e.target.value })}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="label-text">ZIP Code *</label>
                  <input
                    required
                    type="text"
                    value={shipping.postalCode}
                    onChange={(e) => setShipping({ ...shipping, postalCode: e.target.value })}
                    className="input-field"
                  />
                </div>
              </div>
              <div className="sm:col-span-2">
                <label className="label-text">Delivery Notes (Optional)</label>
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Gate code, leave at reception..."
                  className="input-field"
                />
              </div>
            </div>
          </section>

          {/* Payment Method */}
          <section className="card p-6">
            <h2 className="text-lg font-bold text-ink">Payment Method</h2>
            <p className="mt-1 text-xs text-neutral-500">
              Choose a simulated payment method to complete your demo order.
            </p>

            <div className="mt-5 grid gap-3 sm:grid-cols-3">
              {[
                { id: 'card', label: 'Credit / Debit Card', icon: CreditCard },
                { id: 'upi', label: 'Instant UPI', icon: Smartphone },
                { id: 'cod', label: 'Cash on Delivery', icon: Banknote },
              ].map(({ id, label, icon: Icon }) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setPaymentMethod(id)}
                  className={`flex flex-col items-start gap-2 rounded-2xl border p-4 text-left transition ${
                    paymentMethod === id
                      ? 'border-ink bg-ink text-white'
                      : 'border-neutral-200 bg-white text-neutral-700 hover:border-ink'
                  }`}
                >
                  <Icon className="h-5 w-5" />
                  <span className="text-xs font-semibold">{label}</span>
                </button>
              ))}
            </div>

            {paymentMethod === 'card' && (
              <div className="mt-5 grid gap-4 rounded-2xl bg-canvas p-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="label-text">Demo Card Number</label>
                  <input
                    type="text"
                    value={cardNumber}
                    onChange={(e) => setCardNumber(e.target.value)}
                    className="input-field font-mono"
                  />
                </div>
                <div>
                  <label className="label-text">Expiry</label>
                  <input
                    type="text"
                    value={cardExpiry}
                    onChange={(e) => setCardExpiry(e.target.value)}
                    className="input-field font-mono"
                  />
                </div>
                <div>
                  <label className="label-text">CVC</label>
                  <input
                    type="text"
                    value={cardCvc}
                    onChange={(e) => setCardCvc(e.target.value)}
                    className="input-field font-mono"
                  />
                </div>
              </div>
            )}

            {paymentMethod === 'upi' && (
              <div className="mt-5 rounded-2xl bg-canvas p-4">
                <label className="label-text">Demo UPI Handle</label>
                <input
                  type="text"
                  value={upiId}
                  onChange={(e) => setUpiId(e.target.value)}
                  placeholder="yourname@upi"
                  className="input-field"
                />
              </div>
            )}

            {paymentMethod === 'cod' && (
              <div className="mt-5 flex items-center gap-3 rounded-2xl bg-amber-50 p-4 text-xs text-amber-800">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                Pay with cash or card upon delivery. Payment status will be marked as pending until delivered.
              </div>
            )}
          </section>
        </div>

        {/* Order Summary */}
        <div className="lg:col-span-5">
          <div className="card sticky top-28 p-6">
            <h2 className="text-lg font-bold text-ink">Order Review</h2>
            <ul className="mt-5 max-h-80 space-y-4 overflow-y-auto pr-1">
              {items.map((item) => (
                <li
                  key={`${item.product._id}-${item.variant}`}
                  className="flex items-center gap-3.5"
                >
                  <div className="relative h-16 w-14 shrink-0 overflow-hidden rounded-xl bg-stone-150">
                    <ProductImage
                      src={item.product.images?.[0]}
                      alt={item.product.name}
                      className="h-full w-full"
                    />
                    <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-ink text-[10px] font-bold text-white">
                      {item.quantity}
                    </span>
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-ink">{item.product.name}</p>
                    {item.variant && (
                      <p className="text-xs text-neutral-500">{item.variant}</p>
                    )}
                  </div>
                  <span className="text-sm font-semibold text-ink">
                    {formatCurrency(item.product.price * item.quantity)}
                  </span>
                </li>
              ))}
            </ul>

            <dl className="mt-6 space-y-2.5 border-t border-neutral-200 pt-5 text-sm">
              <div className="flex justify-between text-neutral-600">
                <dt>Subtotal</dt>
                <dd className="font-semibold text-ink">{formatCurrency(subtotal)}</dd>
              </div>
              <div className="flex justify-between text-neutral-600">
                <dt>Shipping</dt>
                <dd className="font-semibold text-ink">
                  {shippingFee === 0 ? <span className="text-accent">Free</span> : formatCurrency(shippingFee)}
                </dd>
              </div>
              <div className="flex justify-between text-neutral-600">
                <dt>Estimated Tax (8%)</dt>
                <dd className="font-semibold text-ink">{formatCurrency(tax)}</dd>
              </div>
              <div className="flex justify-between border-t border-neutral-200 pt-3 text-base">
                <dt className="font-bold text-ink">Total Due</dt>
                <dd className="text-xl font-bold text-ink">{formatCurrency(total)}</dd>
              </div>
            </dl>

            <button
              type="submit"
              disabled={placing}
              className="btn-accent mt-6 w-full py-3.5 text-sm"
            >
              {placing ? 'Processing Order...' : `Place Order — ${formatCurrency(total)}`}
            </button>

            <div className="mt-4 flex items-center justify-center gap-2 text-xs text-neutral-400">
              <ShieldCheck className="h-4 w-4 text-accent" />
              Server-verified pricing &amp; instant stock reservation
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}

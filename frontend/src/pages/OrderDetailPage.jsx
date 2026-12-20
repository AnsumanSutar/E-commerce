import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, MapPin, CreditCard, XCircle } from 'lucide-react';
import api from '../lib/api';
import { useToast } from '../context/ToastContext';
import { formatCurrency, formatDateTime, ORDER_STATUS_META } from '../lib/format';
import ProductImage from '../components/ProductImage';

const TIMELINE_STEPS = ['processing', 'packed', 'shipped', 'delivered'];

export default function OrderDetailPage() {
  const { id } = useParams();
  const { showToast } = useToast();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [cancelling, setCancelling] = useState(false);

  useEffect(() => {
    api
      .get(`/orders/${id}`)
      .then(({ data }) => setOrder(data.order))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [id]);

  const handleCancel = async () => {
    if (!window.confirm('Are you sure you want to cancel this order?')) return;
    setCancelling(true);
    try {
      const { data } = await api.patch(`/orders/${order._id}/cancel`);
      setOrder(data.order);
      showToast('Order cancelled and stock restored.', 'info');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setCancelling(false);
    }
  };

  if (loading) {
    return (
      <div className="container-page flex min-h-[50vh] items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-neutral-300 border-t-ink" />
      </div>
    );
  }

  if (!order) {
    return (
      <div className="container-page py-20 text-center">
        <h2 className="text-2xl font-bold text-ink">Order not found</h2>
        <Link to="/orders" className="btn-primary mt-6">Back to Orders</Link>
      </div>
    );
  }

  const meta = ORDER_STATUS_META[order.orderStatus] || ORDER_STATUS_META.processing;
  const currentStepIdx = TIMELINE_STEPS.indexOf(order.orderStatus);
  const canCancel = ['processing', 'packed'].includes(order.orderStatus);

  return (
    <div className="container-page py-10">
      <Link
        to="/orders"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-neutral-500 hover:text-ink"
      >
        <ArrowLeft className="h-3.5 w-3.5" /> Back to Orders
      </Link>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-4 border-b border-neutral-200 pb-6">
        <div>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="font-mono text-2xl font-bold text-ink sm:text-3xl">
              {order.orderNumber}
            </h1>
            <span
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${meta.bg}`}
            >
              <span className={`h-1.5 w-1.5 rounded-full ${meta.dot}`} />
              {meta.label}
            </span>
          </div>
          <p className="mt-1 text-sm text-neutral-500">Placed {formatDateTime(order.createdAt)}</p>
        </div>

        {canCancel && (
          <button
            type="button"
            onClick={handleCancel}
            disabled={cancelling}
            className="inline-flex items-center gap-2 rounded-full border border-rose-200 bg-rose-50 px-4 py-2 text-xs font-semibold text-rose-600 transition hover:bg-rose-100"
          >
            <XCircle className="h-4 w-4" />
            {cancelling ? 'Cancelling...' : 'Cancel Order'}
          </button>
        )}
      </div>

      {/* Progress Tracker */}
      {order.orderStatus !== 'cancelled' && (
        <div className="card mt-8 p-6">
          <div className="grid grid-cols-4 gap-2">
            {TIMELINE_STEPS.map((step, i) => {
              const done = i <= currentStepIdx;
              return (
                <div key={step} className="flex flex-col items-center text-center">
                  <div
                    className={`flex h-9 w-9 items-center justify-center rounded-full border-2 transition ${
                      done
                        ? 'border-accent bg-accent text-white'
                        : 'border-neutral-200 bg-white text-neutral-400'
                    }`}
                  >
                    <CheckCircle2 className="h-4 w-4" />
                  </div>
                  <span
                    className={`mt-2 text-xs font-semibold capitalize ${
                      done ? 'text-ink' : 'text-neutral-400'
                    }`}
                  >
                    {step}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      <div className="mt-8 grid gap-8 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-8">
          <div className="card p-6">
            <h2 className="text-base font-bold text-ink">Items ({order.items.length})</h2>
            <ul className="mt-4 divide-y divide-neutral-100">
              {order.items.map((item, idx) => (
                <li key={idx} className="flex items-center gap-4 py-4 first:pt-0 last:pb-0">
                  <Link
                    to={`/product/${item.slug}`}
                    className="h-20 w-16 shrink-0 overflow-hidden rounded-xl bg-stone-150"
                  >
                    <ProductImage src={item.image} alt={item.name} className="h-full w-full" />
                  </Link>
                  <div className="min-w-0 flex-1">
                    <Link
                      to={`/product/${item.slug}`}
                      className="text-sm font-semibold text-ink hover:text-accent"
                    >
                      {item.name}
                    </Link>
                    <p className="mt-0.5 text-xs text-neutral-500">
                      Qty {item.quantity} {item.variant ? `· ${item.variant}` : ''} ·{' '}
                      {formatCurrency(item.price)} each
                    </p>
                  </div>
                  <p className="text-sm font-bold text-ink">
                    {formatCurrency(item.price * item.quantity)}
                  </p>
                </li>
              ))}
            </ul>
          </div>

          {order.statusHistory?.length > 0 && (
            <div className="card p-6">
              <h2 className="text-base font-bold text-ink">Activity Timeline</h2>
              <ul className="mt-4 space-y-4">
                {[...order.statusHistory].reverse().map((ev, i) => (
                  <li key={i} className="flex gap-3 text-sm">
                    <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-accent" />
                    <div>
                      <p className="font-semibold capitalize text-ink">{ev.status}</p>
                      <p className="text-xs text-neutral-600">{ev.note}</p>
                      <p className="mt-0.5 text-[11px] text-neutral-400">
                        {formatDateTime(ev.at)}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        <div className="space-y-6 lg:col-span-4">
          <div className="card p-6">
            <h2 className="text-base font-bold text-ink">Summary</h2>
            <dl className="mt-4 space-y-2.5 text-sm">
              <div className="flex justify-between text-neutral-600">
                <dt>Subtotal</dt>
                <dd className="font-semibold text-ink">{formatCurrency(order.subtotal)}</dd>
              </div>
              <div className="flex justify-between text-neutral-600">
                <dt>Shipping</dt>
                <dd className="font-semibold text-ink">
                  {order.shippingFee === 0 ? 'Free' : formatCurrency(order.shippingFee)}
                </dd>
              </div>
              <div className="flex justify-between text-neutral-600">
                <dt>Tax</dt>
                <dd className="font-semibold text-ink">{formatCurrency(order.tax)}</dd>
              </div>
              <div className="flex justify-between border-t border-neutral-200 pt-3 text-base">
                <dt className="font-bold text-ink">Total</dt>
                <dd className="font-bold text-ink">{formatCurrency(order.total)}</dd>
              </div>
            </dl>
          </div>

          <div className="card p-6 space-y-4">
            <div>
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-neutral-400">
                <MapPin className="h-3.5 w-3.5" /> Shipping Address
              </div>
              <p className="mt-2 text-sm font-semibold text-ink">{order.shippingAddress?.fullName}</p>
              <p className="text-xs leading-relaxed text-neutral-600">
                {order.shippingAddress?.street}
                <br />
                {order.shippingAddress?.city}, {order.shippingAddress?.state}{' '}
                {order.shippingAddress?.postalCode}
                <br />
                {order.shippingAddress?.phone}
              </p>
            </div>

            <div className="border-t border-neutral-100 pt-4">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-neutral-400">
                <CreditCard className="h-3.5 w-3.5" /> Payment
              </div>
              <p className="mt-2 text-sm font-semibold text-ink">
                {order.paymentDetails?.label || order.paymentMethod.toUpperCase()}
              </p>
              <p className="text-xs text-neutral-500 capitalize">
                Status: {order.paymentStatus} · Ref {order.paymentDetails?.transactionId}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

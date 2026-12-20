import { useEffect, useState } from 'react';
import { useParams, useLocation, Link } from 'react-router-dom';
import { CheckCircle2, Package, ArrowRight } from 'lucide-react';
import api from '../lib/api';
import { formatCurrency, formatDate } from '../lib/format';

export default function OrderConfirmationPage() {
  const { id } = useParams();
  const location = useLocation();
  const [order, setOrder] = useState(location.state?.order || null);
  const [loading, setLoading] = useState(!location.state?.order);

  useEffect(() => {
    if (order) return;
    api
      .get(`/orders/${id}`)
      .then(({ data }) => setOrder(data.order))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [id, order]);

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
        <Link to="/orders" className="btn-primary mt-6">View Orders</Link>
      </div>
    );
  }

  return (
    <div className="container-page py-16">
      <div className="mx-auto max-w-2xl">
        <div className="card p-8 text-center sm:p-12">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
            <CheckCircle2 className="h-9 w-9" />
          </div>
          <p className="mt-5 text-xs font-semibold uppercase tracking-[0.18em] text-accent">
            Order Confirmed
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-ink">
            Thank you for your order!
          </h1>
          <p className="mt-2 text-sm text-neutral-500">
            We have received order <strong className="text-ink">{order.orderNumber}</strong> and
            will begin preparing it right away.
          </p>

          <div className="mt-8 grid gap-4 rounded-2xl bg-canvas p-5 text-left sm:grid-cols-3">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-neutral-400">
                Order Date
              </p>
              <p className="mt-1 text-sm font-semibold text-ink">{formatDate(order.createdAt)}</p>
            </div>
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-neutral-400">
                Payment
              </p>
              <p className="mt-1 text-sm font-semibold text-ink">
                {order.paymentDetails?.label || order.paymentMethod.toUpperCase()}
              </p>
            </div>
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-neutral-400">
                Total Paid
              </p>
              <p className="mt-1 text-sm font-bold text-ink">{formatCurrency(order.total)}</p>
            </div>
          </div>

          <div className="mt-6 rounded-2xl border border-neutral-200/70 p-5 text-left">
            <p className="text-xs font-semibold uppercase tracking-wider text-neutral-400">
              Shipping To
            </p>
            <p className="mt-1.5 text-sm font-semibold text-ink">
              {order.shippingAddress?.fullName}
            </p>
            <p className="text-sm text-neutral-600">
              {order.shippingAddress?.street}, {order.shippingAddress?.city},{' '}
              {order.shippingAddress?.state} {order.shippingAddress?.postalCode}
            </p>
          </div>

          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link to={`/orders/${order._id}`} className="btn-primary">
              <Package className="h-4 w-4" /> Track Order
            </Link>
            <Link to="/shop" className="btn-secondary">
              Continue Shopping <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

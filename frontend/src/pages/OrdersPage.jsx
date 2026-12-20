import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Package, ChevronRight } from 'lucide-react';
import api from '../lib/api';
import { formatCurrency, formatDate, ORDER_STATUS_META } from '../lib/format';
import ProductImage from '../components/ProductImage';
import EmptyState from '../components/EmptyState';

export default function OrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/orders/my-orders')
      .then(({ data }) => setOrders(data.orders || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="container-page flex min-h-[50vh] items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-neutral-300 border-t-ink" />
      </div>
    );
  }

  return (
    <div className="container-page py-10">
      <div className="border-b border-neutral-200 pb-5">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-accent">Account</p>
        <h1 className="mt-1 text-3xl font-bold tracking-tight text-ink">Order History</h1>
      </div>

      <div className="mt-8">
        {orders.length === 0 ? (
          <EmptyState
            icon={Package}
            title="No orders yet"
            description="When you place an order, it will appear here with full tracking details."
            actionLabel="Start Shopping"
            actionTo="/shop"
          />
        ) : (
          <div className="space-y-4">
            {orders.map((order) => {
              const meta = ORDER_STATUS_META[order.orderStatus] || ORDER_STATUS_META.processing;
              return (
                <Link
                  key={order._id}
                  to={`/orders/${order._id}`}
                  className="card block p-5 transition hover:border-neutral-300 hover:shadow-card-hover sm:p-6"
                >
                  <div className="flex flex-wrap items-center justify-between gap-4 border-b border-neutral-100 pb-4">
                    <div className="flex flex-wrap items-center gap-x-8 gap-y-2">
                      <div>
                        <p className="text-[11px] font-semibold uppercase tracking-wider text-neutral-400">
                          Order
                        </p>
                        <p className="font-mono text-sm font-bold text-ink">{order.orderNumber}</p>
                      </div>
                      <div>
                        <p className="text-[11px] font-semibold uppercase tracking-wider text-neutral-400">
                          Placed
                        </p>
                        <p className="text-sm font-medium text-neutral-700">
                          {formatDate(order.createdAt)}
                        </p>
                      </div>
                      <div>
                        <p className="text-[11px] font-semibold uppercase tracking-wider text-neutral-400">
                          Total
                        </p>
                        <p className="text-sm font-bold text-ink">{formatCurrency(order.total)}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${meta.bg}`}
                      >
                        <span className={`h-1.5 w-1.5 rounded-full ${meta.dot}`} />
                        {meta.label}
                      </span>
                      <ChevronRight className="h-4 w-4 text-neutral-400" />
                    </div>
                  </div>

                  <div className="mt-4 flex flex-wrap items-center gap-3">
                    {order.items.slice(0, 4).map((item, idx) => (
                      <div key={idx} className="flex items-center gap-3">
                        <ProductImage
                          src={item.image}
                          alt={item.name}
                          className="h-14 w-12 rounded-lg"
                        />
                        {order.items.length === 1 && (
                          <div>
                            <p className="text-sm font-semibold text-ink">{item.name}</p>
                            <p className="text-xs text-neutral-500">
                              Qty {item.quantity} {item.variant ? `· ${item.variant}` : ''}
                            </p>
                          </div>
                        )}
                      </div>
                    ))}
                    {order.items.length > 4 && (
                      <span className="rounded-full bg-stone-150 px-3 py-1 text-xs font-semibold text-neutral-600">
                        +{order.items.length - 4} more
                      </span>
                    )}
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

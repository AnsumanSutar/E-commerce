import { useEffect, useState, useCallback } from 'react';
import api from '../../lib/api';
import { useToast } from '../../context/ToastContext';
import { formatCurrency, formatDate, ORDER_STATUS_META } from '../../lib/format';

const STATUSES = ['processing', 'packed', 'shipped', 'delivered', 'cancelled'];

export default function AdminOrdersPage() {
  const { showToast } = useToast();
  const [orders, setOrders] = useState([]);
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(true);

  const loadOrders = useCallback(async () => {
    setLoading(true);
    try {
      const q = filter !== 'all' ? `?status=${filter}` : '';
      const { data } = await api.get(`/admin/orders${q}`);
      setOrders(data.orders || []);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  }, [filter, showToast]);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  const handleStatusChange = async (orderId, nextStatus) => {
    try {
      await api.patch(`/admin/orders/${orderId}/status`, { status: nextStatus });
      showToast(`Order marked as ${nextStatus}.`);
      await loadOrders();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-ink">Orders</h1>
          <p className="mt-1 text-sm text-neutral-500">
            Update fulfillment stages and review customer orders.
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {['all', ...STATUSES].map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setFilter(st)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold capitalize transition ${
                filter === st
                  ? 'bg-ink text-white'
                  : 'border border-neutral-200 bg-white text-neutral-600 hover:border-ink'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-neutral-200 bg-canvas text-[11px] uppercase tracking-wider text-neutral-500">
              <tr>
                <th className="px-5 py-3.5 font-semibold">Order</th>
                <th className="px-5 py-3.5 font-semibold">Customer</th>
                <th className="px-5 py-3.5 font-semibold">Items</th>
                <th className="px-5 py-3.5 font-semibold">Payment</th>
                <th className="px-5 py-3.5 font-semibold">Total</th>
                <th className="px-5 py-3.5 font-semibold">Fulfillment</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-5 py-10 text-center text-sm text-neutral-400">
                    Loading orders...
                  </td>
                </tr>
              ) : orders.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-5 py-10 text-center text-sm text-neutral-400">
                    No orders match this status.
                  </td>
                </tr>
              ) : (
                orders.map((order) => {
                  const meta = ORDER_STATUS_META[order.orderStatus] || ORDER_STATUS_META.processing;
                  return (
                    <tr key={order._id} className="hover:bg-canvas/60">
                      <td className="px-5 py-4">
                        <p className="font-mono text-xs font-bold text-ink">{order.orderNumber}</p>
                        <p className="text-[11px] text-neutral-400">{formatDate(order.createdAt)}</p>
                      </td>
                      <td className="px-5 py-4">
                        <p className="text-xs font-semibold text-ink">{order.user?.name || 'Customer'}</p>
                        <p className="text-[11px] text-neutral-400">{order.user?.email}</p>
                      </td>
                      <td className="px-5 py-4 text-xs text-neutral-600">
                        {order.items.reduce((s, i) => s + i.quantity, 0)} item(s)
                      </td>
                      <td className="px-5 py-4 text-xs">
                        <span className="font-medium uppercase text-neutral-700">
                          {order.paymentMethod}
                        </span>
                        <span className="block text-[11px] capitalize text-neutral-400">
                          {order.paymentStatus}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-sm font-bold text-ink">
                        {formatCurrency(order.total)}
                      </td>
                      <td className="px-5 py-4">
                        <select
                          value={order.orderStatus}
                          onChange={(e) => handleStatusChange(order._id, e.target.value)}
                          className={`rounded-full border px-3 py-1 text-xs font-semibold capitalize focus:outline-none ${meta.bg}`}
                        >
                          {STATUSES.map((st) => (
                            <option key={st} value={st} className="bg-white text-ink">
                              {st}
                            </option>
                          ))}
                        </select>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

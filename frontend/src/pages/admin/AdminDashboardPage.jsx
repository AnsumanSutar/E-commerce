import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { DollarSign, ShoppingCart, Package, Users, AlertTriangle, ArrowRight } from 'lucide-react';
import api from '../../lib/api';
import { formatCurrency, formatDate, ORDER_STATUS_META } from '../../lib/format';
import ProductImage from '../../components/ProductImage';

export default function AdminDashboardPage() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/admin/stats')
      .then(({ data }) => setStats(data.stats))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading || !stats) {
    return (
      <div className="flex min-h-[45vh] items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-neutral-300 border-t-ink" />
      </div>
    );
  }

  const kpis = [
    {
      label: 'Total Revenue',
      value: formatCurrency(stats.totalRevenue),
      sub: `Avg order ${formatCurrency(stats.avgOrderValue)}`,
      icon: DollarSign,
      tone: 'bg-emerald-50 text-emerald-700',
    },
    {
      label: 'Total Orders',
      value: stats.totalOrders,
      sub: `${stats.statusBreakdown?.processing || 0} processing`,
      icon: ShoppingCart,
      tone: 'bg-sky-50 text-sky-700',
    },
    {
      label: 'Catalog Products',
      value: stats.totalProducts,
      sub: `${stats.lowStockProducts?.length || 0} low stock`,
      icon: Package,
      tone: 'bg-amber-50 text-amber-700',
    },
    {
      label: 'Registered Users',
      value: stats.totalUsers,
      sub: 'Customers & admins',
      icon: Users,
      tone: 'bg-indigo-50 text-indigo-700',
    },
  ];

  const maxCatValue = Math.max(
    1,
    ...(stats.categoryBreakdown || []).map((c) => c.inventoryValue || 0)
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-ink">Dashboard Overview</h1>
        <p className="mt-1 text-sm text-neutral-500">
          Real-time store metrics pulled directly from MongoDB.
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {kpis.map(({ label, value, sub, icon: Icon, tone }) => (
          <div key={label} className="card p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
                {label}
              </span>
              <span className={`flex h-9 w-9 items-center justify-center rounded-xl ${tone}`}>
                <Icon className="h-4 w-4" />
              </span>
            </div>
            <p className="mt-3 text-2xl font-bold text-ink">{value}</p>
            <p className="mt-1 text-xs text-neutral-500">{sub}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-6 xl:grid-cols-12">
        {/* Recent Orders */}
        <div className="card p-6 xl:col-span-7">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-ink">Recent Orders</h2>
            <Link
              to="/admin/orders"
              className="inline-flex items-center gap-1 text-xs font-semibold text-accent hover:underline"
            >
              Manage all <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-neutral-100 text-[11px] uppercase tracking-wider text-neutral-400">
                  <th className="pb-3 font-semibold">Order</th>
                  <th className="pb-3 font-semibold">Customer</th>
                  <th className="pb-3 font-semibold">Date</th>
                  <th className="pb-3 font-semibold">Status</th>
                  <th className="pb-3 text-right font-semibold">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100">
                {(stats.recentOrders || []).map((order) => {
                  const meta = ORDER_STATUS_META[order.orderStatus] || ORDER_STATUS_META.processing;
                  return (
                    <tr key={order._id} className="hover:bg-canvas">
                      <td className="py-3 font-mono text-xs font-semibold text-ink">
                        {order.orderNumber}
                      </td>
                      <td className="py-3 text-xs text-neutral-600">
                        {order.user?.name || 'Customer'}
                      </td>
                      <td className="py-3 text-xs text-neutral-500">
                        {formatDate(order.createdAt)}
                      </td>
                      <td className="py-3">
                        <span
                          className={`inline-flex rounded-full border px-2 py-0.5 text-[10px] font-semibold ${meta.bg}`}
                        >
                          {meta.label}
                        </span>
                      </td>
                      <td className="py-3 text-right text-xs font-bold text-ink">
                        {formatCurrency(order.total)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Low Stock + Inventory Value */}
        <div className="space-y-6 xl:col-span-5">
          <div className="card p-6">
            <h2 className="text-base font-bold text-ink">Inventory by Category</h2>
            <div className="mt-4 space-y-3.5">
              {(stats.categoryBreakdown || []).map((cat) => {
                const pct = Math.max(8, Math.round((cat.inventoryValue / maxCatValue) * 100));
                return (
                  <div key={cat._id}>
                    <div className="flex justify-between text-xs">
                      <span className="font-semibold text-ink">
                        {cat._id}{' '}
                        <span className="font-normal text-neutral-400">({cat.count})</span>
                      </span>
                      <span className="font-medium text-neutral-600">
                        {formatCurrency(cat.inventoryValue)}
                      </span>
                    </div>
                    <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-neutral-100">
                      <div
                        className="h-full rounded-full bg-accent"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="card p-6">
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-amber-500" />
              <h2 className="text-base font-bold text-ink">Low Stock Alerts</h2>
            </div>
            <div className="mt-4 space-y-3">
              {(stats.lowStockProducts || []).length === 0 ? (
                <p className="text-xs text-neutral-500">All products are well stocked.</p>
              ) : (
                stats.lowStockProducts.map((p) => (
                  <div key={p._id} className="flex items-center gap-3">
                    <ProductImage
                      src={p.images?.[0]}
                      alt={p.name}
                      className="h-10 w-10 shrink-0 rounded-lg"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-semibold text-ink">{p.name}</p>
                      <p className="text-[11px] text-neutral-400">{p.sku}</p>
                    </div>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                        p.stock === 0
                          ? 'bg-rose-50 text-rose-600'
                          : 'bg-amber-50 text-amber-700'
                      }`}
                    >
                      {p.stock} left
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

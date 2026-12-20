import { NavLink, Outlet, Link } from 'react-router-dom';
import {
  LayoutDashboard,
  Package,
  ShoppingCart,
  Users,
  ArrowLeft,
} from 'lucide-react';

const NAV_ITEMS = [
  { to: '/admin', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/admin/products', label: 'Products', icon: Package },
  { to: '/admin/orders', label: 'Orders', icon: ShoppingCart },
  { to: '/admin/users', label: 'Users', icon: Users },
];

export default function AdminLayout() {
  return (
    <div className="container-page py-8">
      <div className="flex flex-col gap-6 lg:flex-row lg:gap-8">
        {/* Sidebar */}
        <aside className="lg:w-60 lg:shrink-0">
          <div className="card p-4 lg:sticky lg:top-28">
            <div className="border-b border-neutral-100 px-3 pb-3">
              <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-accent">
                Admin Studio
              </p>
              <h2 className="mt-0.5 text-base font-bold text-ink">KOVA Console</h2>
            </div>

            <nav className="mt-3 flex gap-1 overflow-x-auto lg:flex-col">
              {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
                <NavLink
                  key={to}
                  to={to}
                  end={end}
                  className={({ isActive }) =>
                    `flex shrink-0 items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                      isActive
                        ? 'bg-ink text-white'
                        : 'text-neutral-600 hover:bg-neutral-100 hover:text-ink'
                    }`
                  }
                >
                  <Icon className="h-4 w-4" />
                  {label}
                </NavLink>
              ))}
            </nav>

            <div className="mt-4 hidden border-t border-neutral-100 pt-3 lg:block">
              <Link
                to="/"
                className="flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold text-neutral-500 transition hover:bg-neutral-100 hover:text-ink"
              >
                <ArrowLeft className="h-3.5 w-3.5" /> Back to Storefront
              </Link>
            </div>
          </div>
        </aside>

        {/* Main Content */}
        <div className="min-w-0 flex-1">
          <Outlet />
        </div>
      </div>
    </div>
  );
}

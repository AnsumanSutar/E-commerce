import { useState, useRef, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
  Search,
  ShoppingBag,
  Heart,
  User,
  Menu,
  X,
  LogOut,
  Package,
  LayoutDashboard,
  ChevronDown,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { useToast } from '../context/ToastContext';

const CATEGORIES = [
  'Electronics',
  'Fashion',
  'Home & Living',
  'Accessories',
  'Fitness',
];

export default function Navbar() {
  const { user, isAdmin, logout } = useAuth();
  const { itemCount, setDrawerOpen } = useCart();
  const { count: wishlistCount } = useWishlist();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const userMenuRef = useRef(null);
  const searchInputRef = useRef(null);

  useEffect(() => {
    setMobileMenuOpen(false);
    setUserMenuOpen(false);
  }, [location.pathname, location.search]);

  useEffect(() => {
    if (searchOpen) {
      setTimeout(() => searchInputRef.current?.focus(), 60);
    }
  }, [searchOpen]);

  useEffect(() => {
    function handleOutside(e) {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target)) {
        setUserMenuOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    const q = searchQuery.trim();
    setSearchOpen(false);
    navigate(q ? `/shop?search=${encodeURIComponent(q)}` : '/shop');
  };

  const handleLogout = async () => {
    await logout();
    showToast('Signed out successfully.', 'info');
    navigate('/');
  };

  return (
    <header className="sticky top-0 z-40 border-b border-neutral-200/70 bg-canvas/85 backdrop-blur-md">
      {/* Announcement strip */}
      <div className="bg-ink text-white">
        <div className="container-page flex h-8 items-center justify-center text-[11px] font-medium tracking-wide">
          Complimentary express shipping on orders over $100 · Free 30-day returns
        </div>
      </div>

      <div className="container-page flex h-16 items-center justify-between gap-4">
        {/* Left: Mobile toggle + Logo */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            className="rounded-full p-2 text-ink transition hover:bg-neutral-200/60 lg:hidden"
            aria-label="Toggle navigation menu"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>

          <Link
            to="/"
            className="flex items-center gap-2 text-xl font-bold tracking-tight text-ink"
          >
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-ink text-xs font-bold text-white">
              K
            </span>
            <span className="tracking-[0.14em]">KOVA</span>
          </Link>
        </div>

        {/* Center: Desktop Nav */}
        <nav className="hidden items-center gap-7 lg:flex">
          <Link
            to="/shop"
            className="text-sm font-medium text-neutral-600 transition hover:text-ink"
          >
            Shop All
          </Link>
          {CATEGORIES.map((cat) => (
            <Link
              key={cat}
              to={`/shop?category=${encodeURIComponent(cat)}`}
              className="text-sm font-medium text-neutral-600 transition hover:text-ink"
            >
              {cat}
            </Link>
          ))}
        </nav>

        {/* Right: Actions */}
        <div className="flex items-center gap-1 sm:gap-2">
          <button
            type="button"
            onClick={() => setSearchOpen((v) => !v)}
            className="rounded-full p-2 text-neutral-700 transition hover:bg-neutral-200/60 hover:text-ink"
            aria-label="Search products"
          >
            <Search className="h-[19px] w-[19px]" />
          </button>

          <Link
            to="/wishlist"
            className="relative rounded-full p-2 text-neutral-700 transition hover:bg-neutral-200/60 hover:text-ink"
            aria-label="Wishlist"
          >
            <Heart className="h-[19px] w-[19px]" />
            {wishlistCount > 0 && (
              <span className="absolute right-0.5 top-0.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-bold text-white">
                {wishlistCount}
              </span>
            )}
          </Link>

          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            className="relative rounded-full p-2 text-neutral-700 transition hover:bg-neutral-200/60 hover:text-ink"
            aria-label="Open shopping bag"
          >
            <ShoppingBag className="h-[19px] w-[19px]" />
            {itemCount > 0 && (
              <span className="absolute right-0.5 top-0.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-accent px-1 text-[10px] font-bold text-white">
                {itemCount}
              </span>
            )}
          </button>

          {/* User menu */}
          {user ? (
            <div className="relative ml-1" ref={userMenuRef}>
              <button
                type="button"
                onClick={() => setUserMenuOpen((v) => !v)}
                className="flex items-center gap-1.5 rounded-full border border-neutral-200 bg-white py-1.5 pl-1.5 pr-3 text-xs font-semibold text-ink transition hover:border-neutral-300"
              >
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-ink text-[11px] font-bold text-white">
                  {user.name.charAt(0).toUpperCase()}
                </span>
                <span className="hidden max-w-[90px] truncate sm:inline">
                  {user.name.split(' ')[0]}
                </span>
                <ChevronDown className="h-3.5 w-3.5 text-neutral-400" />
              </button>

              {userMenuOpen && (
                <div className="animate-fade-in absolute right-0 mt-2 w-56 overflow-hidden rounded-2xl border border-neutral-200 bg-white p-1.5 shadow-xl">
                  <div className="border-b border-neutral-100 px-3 py-2.5">
                    <p className="truncate text-sm font-semibold text-ink">{user.name}</p>
                    <p className="truncate text-xs text-neutral-500">{user.email}</p>
                  </div>
                  <div className="py-1">
                    {isAdmin && (
                      <Link
                        to="/admin"
                        className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-accent transition hover:bg-accent-soft"
                      >
                        <LayoutDashboard className="h-4 w-4" />
                        Admin Dashboard
                      </Link>
                    )}
                    <Link
                      to="/profile"
                      className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-neutral-700 transition hover:bg-neutral-100"
                    >
                      <User className="h-4 w-4" />
                      Account & Addresses
                    </Link>
                    <Link
                      to="/orders"
                      className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-neutral-700 transition hover:bg-neutral-100"
                    >
                      <Package className="h-4 w-4" />
                      Order History
                    </Link>
                    <Link
                      to="/wishlist"
                      className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-neutral-700 transition hover:bg-neutral-100"
                    >
                      <Heart className="h-4 w-4" />
                      Saved Wishlist
                    </Link>
                  </div>
                  <div className="border-t border-neutral-100 pt-1">
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-rose-600 transition hover:bg-rose-50"
                    >
                      <LogOut className="h-4 w-4" />
                      Sign Out
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <Link
              to="/login"
              className="ml-1 hidden rounded-full bg-ink px-4 py-2 text-xs font-semibold text-white transition hover:bg-neutral-800 sm:inline-flex"
            >
              Sign In
            </Link>
          )}
        </div>
      </div>

      {/* Expandable Search Bar */}
      {searchOpen && (
        <div className="border-t border-neutral-200/70 bg-white">
          <form onSubmit={handleSearch} className="container-page flex items-center gap-3 py-3">
            <Search className="h-4 w-4 shrink-0 text-neutral-400" />
            <input
              ref={searchInputRef}
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search headphones, leather sneakers, ceramic lamps..."
              className="w-full bg-transparent text-sm text-ink placeholder:text-neutral-400 focus:outline-none"
            />
            <button type="submit" className="btn-primary py-1.5 px-4 text-xs">
              Search
            </button>
            <button
              type="button"
              onClick={() => setSearchOpen(false)}
              className="rounded-full p-1.5 text-neutral-400 hover:bg-neutral-100 hover:text-ink"
              aria-label="Close search"
            >
              <X className="h-4 w-4" />
            </button>
          </form>
        </div>
      )}

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="border-t border-neutral-200 bg-white lg:hidden">
          <div className="container-page flex flex-col gap-1 py-4">
            <Link
              to="/shop"
              className="rounded-xl px-3 py-2.5 text-sm font-semibold text-ink hover:bg-neutral-100"
            >
              Shop All
            </Link>
            {CATEGORIES.map((cat) => (
              <Link
                key={cat}
                to={`/shop?category=${encodeURIComponent(cat)}`}
                className="rounded-xl px-3 py-2.5 text-sm text-neutral-600 hover:bg-neutral-100 hover:text-ink"
              >
                {cat}
              </Link>
            ))}
            {!user && (
              <div className="mt-3 flex gap-2 border-t border-neutral-100 pt-3">
                <Link to="/login" className="btn-primary flex-1 py-2.5 text-xs">
                  Sign In
                </Link>
                <Link to="/register" className="btn-secondary flex-1 py-2.5 text-xs">
                  Create Account
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}

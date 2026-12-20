import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useState } from 'react';
import { useToast } from '../context/ToastContext';

export default function Footer() {
  const [email, setEmail] = useState('');
  const { showToast } = useToast();

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (!email.trim() || !email.includes('@')) {
      showToast('Please enter a valid email address.', 'error');
      return;
    }
    showToast('Welcome to Kova! You are subscribed to new releases.');
    setEmail('');
  };

  return (
    <footer className="mt-20 border-t border-neutral-200/80 bg-white">
      <div className="container-page py-16">
        <div className="grid gap-12 lg:grid-cols-12">
          {/* Brand + Newsletter */}
          <div className="lg:col-span-5">
            <Link to="/" className="inline-flex items-center gap-2 text-xl font-bold text-ink">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-ink text-xs font-bold text-white">
                K
              </span>
              <span className="tracking-[0.14em]">KOVA</span>
            </Link>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-neutral-500">
              Thoughtfully engineered electronics, timeless wardrobe staples, and calm objects for
              the modern home. Built to last beyond the season.
            </p>

            <form onSubmit={handleSubscribe} className="mt-6 flex max-w-sm items-center gap-2">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email for drops"
                className="input-field rounded-full py-2.5"
              />
              <button
                type="submit"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-ink text-white transition hover:bg-neutral-800"
                aria-label="Subscribe"
              >
                <ArrowRight className="h-4 w-4" />
              </button>
            </form>
          </div>

          {/* Links */}
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:col-span-7">
            <div>
              <h4 className="text-xs font-semibold uppercase tracking-wider text-ink">Shop</h4>
              <ul className="mt-4 space-y-2.5 text-sm text-neutral-500">
                <li><Link to="/shop" className="hover:text-ink">All Products</Link></li>
                <li><Link to="/shop?category=Electronics" className="hover:text-ink">Electronics</Link></li>
                <li><Link to="/shop?category=Fashion" className="hover:text-ink">Fashion</Link></li>
                <li><Link to="/shop?category=Home%20%26%20Living" className="hover:text-ink">Home & Living</Link></li>
                <li><Link to="/shop?category=Accessories" className="hover:text-ink">Accessories</Link></li>
                <li><Link to="/shop?category=Fitness" className="hover:text-ink">Fitness</Link></li>
              </ul>
            </div>

            <div>
              <h4 className="text-xs font-semibold uppercase tracking-wider text-ink">Account</h4>
              <ul className="mt-4 space-y-2.5 text-sm text-neutral-500">
                <li><Link to="/profile" className="hover:text-ink">My Profile</Link></li>
                <li><Link to="/orders" className="hover:text-ink">Order History</Link></li>
                <li><Link to="/wishlist" className="hover:text-ink">Wishlist</Link></li>
                <li><Link to="/cart" className="hover:text-ink">Shopping Bag</Link></li>
              </ul>
            </div>

            <div>
              <h4 className="text-xs font-semibold uppercase tracking-wider text-ink">Demo Info</h4>
              <ul className="mt-4 space-y-2.5 text-sm text-neutral-500">
                <li>MERN Stack Storefront</li>
                <li>Mock Checkout Enabled</li>
                <li>30-Day Demo Returns</li>
                <li className="text-xs text-neutral-400">
                  Admin: admin@kova.shop
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-14 flex flex-col items-center justify-between gap-4 border-t border-neutral-100 pt-8 text-xs text-neutral-400 sm:flex-row">
          <p>© {new Date().getFullYear()} KOVA Commerce. Built with MongoDB, Express, React & Node.js.</p>
          <div className="flex gap-6">
            <span>Privacy Policy</span>
            <span>Terms of Service</span>
            <span>Shipping Guide</span>
          </div>
        </div>
      </div>
    </footer>
  );
}

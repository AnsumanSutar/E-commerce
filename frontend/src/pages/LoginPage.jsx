import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function LoginPage() {
  const { login } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from || '/';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const user = await login(email, password);
      showToast(`Welcome back, ${user.name.split(' ')[0]}!`);
      navigate(user.role === 'admin' && from === '/' ? '/admin' : from, { replace: true });
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const fillDemo = (demoEmail) => {
    setEmail(demoEmail);
    setPassword('Password123!');
  };

  return (
    <div className="container-page flex min-h-[75vh] items-center justify-center py-12">
      <div className="card w-full max-w-md p-8 sm:p-10">
        <div className="text-center">
          <span className="mx-auto flex h-10 w-10 items-center justify-center rounded-xl bg-ink text-sm font-bold text-white">
            K
          </span>
          <h1 className="mt-4 text-2xl font-bold tracking-tight text-ink">Sign in to KOVA</h1>
          <p className="mt-1.5 text-sm text-neutral-500">
            Access your orders, wishlist, and saved addresses.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-8 space-y-4">
          <div>
            <label className="label-text">Email Address</label>
            <input
              required
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="input-field"
            />
          </div>
          <div>
            <label className="label-text">Password</label>
            <input
              required
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="input-field"
            />
          </div>
          <button type="submit" disabled={submitting} className="btn-primary w-full py-3">
            {submitting ? 'Signing in...' : 'Sign In'} <ArrowRight className="h-4 w-4" />
          </button>
        </form>

        {/* Demo Quick Fill */}
        <div className="mt-6 rounded-2xl bg-canvas p-4">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-neutral-500">
            Quick Demo Accounts
          </p>
          <div className="mt-2.5 flex gap-2">
            <button
              type="button"
              onClick={() => fillDemo('maya@kova.shop')}
              className="btn-secondary flex-1 py-1.5 px-3 text-xs"
            >
              Customer
            </button>
            <button
              type="button"
              onClick={() => fillDemo('admin@kova.shop')}
              className="btn-secondary flex-1 py-1.5 px-3 text-xs"
            >
              Admin
            </button>
          </div>
        </div>

        <p className="mt-6 text-center text-xs text-neutral-500">
          New to KOVA?{' '}
          <Link to="/register" className="font-semibold text-accent hover:underline">
            Create an account
          </Link>
        </p>
      </div>
    </div>
  );
}

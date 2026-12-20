import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api from '../lib/api';
import { useAuth } from './AuthContext';
import { useToast } from './ToastContext';

const WishlistContext = createContext(null);

export function WishlistProvider({ children }) {
  const { user, loading: authLoading } = useAuth();
  const { showToast } = useToast();
  const [products, setProducts] = useState([]);

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      setProducts([]);
      return;
    }

    let cancelled = false;
    api
      .get('/wishlist')
      .then(({ data }) => {
        if (!cancelled) setProducts(data.products || []);
      })
      .catch(() => {
        if (!cancelled) setProducts([]);
      });

    return () => {
      cancelled = true;
    };
  }, [user, authLoading]);

  const isWishlisted = useCallback(
    (productId) => products.some((p) => p._id === productId),
    [products]
  );

  const toggleWishlist = useCallback(
    async (product) => {
      if (!user) {
        showToast('Please sign in to save items to your wishlist.', 'info');
        return false;
      }
      try {
        const { data } = await api.post(`/wishlist/${product._id}`);
        setProducts(data.products || []);
        showToast(
          data.added
            ? `Saved ${product.name} to wishlist`
            : `Removed ${product.name} from wishlist`,
          'info'
        );
        return data.added;
      } catch (err) {
        showToast(err.message, 'error');
        return false;
      }
    },
    [user, showToast]
  );

  return (
    <WishlistContext.Provider
      value={{
        products,
        count: products.length,
        isWishlisted,
        toggleWishlist,
      }}
    >
      {children}
    </WishlistContext.Provider>
  );
}

export function useWishlist() {
  const ctx = useContext(WishlistContext);
  if (!ctx) throw new Error('useWishlist must be used within WishlistProvider');
  return ctx;
}

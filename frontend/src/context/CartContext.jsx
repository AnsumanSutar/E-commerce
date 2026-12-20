import { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import api from '../lib/api';
import { useAuth } from './AuthContext';
import { useToast } from './ToastContext';
import { FREE_SHIPPING_THRESHOLD, FLAT_SHIPPING_FEE, TAX_RATE } from '../lib/format';

const STORAGE_KEY = 'kova_guest_cart_v1';
const CartContext = createContext(null);

function loadGuestCart() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveGuestCart(items) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  } catch {
    // ignore storage errors
  }
}

export function CartProvider({ children }) {
  const { user, loading: authLoading } = useAuth();
  const { showToast } = useToast();
  const [items, setItems] = useState([]);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [syncing, setSyncing] = useState(false);

  // Sync guest cart with backend when logged in
  useEffect(() => {
    if (authLoading) return;

    let cancelled = false;
    async function sync() {
      if (user) {
        setSyncing(true);
        try {
          const guestItems = loadGuestCart();
          if (guestItems.length > 0) {
            const payload = guestItems.map((i) => ({
              productId: i.product._id,
              quantity: i.quantity,
              variant: i.variant || '',
            }));
            const { data } = await api.post('/cart/merge', { items: payload });
            if (!cancelled) {
              setItems(data.items || []);
              localStorage.removeItem(STORAGE_KEY);
            }
          } else {
            const { data } = await api.get('/cart');
            if (!cancelled) setItems(data.items || []);
          }
        } catch {
          if (!cancelled) setItems([]);
        } finally {
          if (!cancelled) setSyncing(false);
        }
      } else {
        setItems(loadGuestCart());
      }
    }

    sync();
    return () => {
      cancelled = true;
    };
  }, [user, authLoading]);

  const addItem = useCallback(
    async (product, quantity = 1, variant = '', openDrawer = true) => {
      if (!product || product.stock < 1) {
        showToast('This item is currently out of stock.', 'error');
        return;
      }
      const chosenVariant = variant || product.variantOptions?.[0] || '';

      if (user) {
        try {
          const { data } = await api.post('/cart', {
            productId: product._id,
            quantity,
            variant: chosenVariant,
          });
          setItems(data.items || []);
          showToast(`Added ${product.name} to bag`);
          if (openDrawer) setDrawerOpen(true);
        } catch (err) {
          showToast(err.message, 'error');
        }
      } else {
        setItems((prev) => {
          const next = [...prev];
          const idx = next.findIndex(
            (i) => i.product._id === product._id && (i.variant || '') === chosenVariant
          );
          if (idx >= 0) {
            next[idx] = {
              ...next[idx],
              quantity: Math.min(product.stock, next[idx].quantity + quantity),
            };
          } else {
            next.push({
              product: {
                _id: product._id,
                name: product.name,
                slug: product.slug,
                price: product.price,
                compareAtPrice: product.compareAtPrice,
                images: product.images,
                stock: product.stock,
                brand: product.brand,
                category: product.category,
              },
              quantity: Math.min(product.stock, quantity),
              variant: chosenVariant,
            });
          }
          saveGuestCart(next);
          return next;
        });
        showToast(`Added ${product.name} to bag`);
        if (openDrawer) setDrawerOpen(true);
      }
    },
    [user, showToast]
  );

  const updateQuantity = useCallback(
    async (productId, variant = '', quantity) => {
      if (user) {
        try {
          const { data } = await api.put('/cart', {
            productId,
            variant,
            quantity,
          });
          setItems(data.items || []);
        } catch (err) {
          showToast(err.message, 'error');
        }
      } else {
        setItems((prev) => {
          const next =
            quantity <= 0
              ? prev.filter(
                  (i) => !(i.product._id === productId && (i.variant || '') === variant)
                )
              : prev.map((i) =>
                  i.product._id === productId && (i.variant || '') === variant
                    ? { ...i, quantity: Math.min(i.product.stock, quantity) }
                    : i
                );
          saveGuestCart(next);
          return next;
        });
      }
    },
    [user, showToast]
  );

  const removeItem = useCallback(
    async (productId, variant = '') => {
      if (user) {
        try {
          const query = variant ? `?variant=${encodeURIComponent(variant)}` : '';
          const { data } = await api.delete(`/cart/${productId}${query}`);
          setItems(data.items || []);
        } catch (err) {
          showToast(err.message, 'error');
        }
      } else {
        setItems((prev) => {
          const next = prev.filter(
            (i) => !(i.product._id === productId && (i.variant || '') === variant)
          );
          saveGuestCart(next);
          return next;
        });
      }
    },
    [user, showToast]
  );

  const clearCart = useCallback(async () => {
    setItems([]);
    localStorage.removeItem(STORAGE_KEY);
    if (user) {
      try {
        await api.delete('/cart');
      } catch {
        // ignore
      }
    }
  }, [user]);

  const totals = useMemo(() => {
    const itemCount = items.reduce((sum, i) => sum + i.quantity, 0);
    const subtotal = Math.round(items.reduce((sum, i) => sum + i.product.price * i.quantity, 0) * 100) / 100;
    const shippingFee = subtotal === 0 || subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : FLAT_SHIPPING_FEE;
    const tax = Math.round(subtotal * TAX_RATE * 100) / 100;
    const total = Math.round((subtotal + shippingFee + tax) * 100) / 100;
    const freeShippingRemaining = Math.max(0, Math.round((FREE_SHIPPING_THRESHOLD - subtotal) * 100) / 100);
    return { itemCount, subtotal, shippingFee, tax, total, freeShippingRemaining };
  }, [items]);

  return (
    <CartContext.Provider
      value={{
        items,
        syncing,
        drawerOpen,
        setDrawerOpen,
        addItem,
        updateQuantity,
        removeItem,
        clearCart,
        ...totals,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
}

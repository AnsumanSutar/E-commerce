import { Heart } from 'lucide-react';
import { useWishlist } from '../context/WishlistContext';
import { useAuth } from '../context/AuthContext';
import ProductCard from '../components/ProductCard';
import EmptyState from '../components/EmptyState';

export default function WishlistPage() {
  const { user } = useAuth();
  const { products } = useWishlist();

  return (
    <div className="container-page py-10">
      <div className="border-b border-neutral-200 pb-5">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-accent">Saved Items</p>
        <h1 className="mt-1 text-3xl font-bold tracking-tight text-ink">My Wishlist</h1>
      </div>

      <div className="mt-8">
        {!user ? (
          <EmptyState
            icon={Heart}
            title="Sign in to view your wishlist"
            description="Keep track of your favorite essentials across sessions by signing into your account."
            actionLabel="Sign In"
            actionTo="/login"
          />
        ) : products.length === 0 ? (
          <EmptyState
            icon={Heart}
            title="Your wishlist is empty"
            description="Tap the heart icon on any product to save it here for later."
            actionLabel="Explore Catalog"
            actionTo="/shop"
          />
        ) : (
          <div className="grid grid-cols-2 gap-x-5 gap-y-10 md:grid-cols-3 lg:grid-cols-4">
            {products.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

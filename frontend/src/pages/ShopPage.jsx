import { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { SlidersHorizontal, Search, X, RotateCcw } from 'lucide-react';
import api from '../lib/api';
import ProductCard from '../components/ProductCard';
import SkeletonCard from '../components/SkeletonCard';
import EmptyState from '../components/EmptyState';

const CATEGORIES = ['all', 'Electronics', 'Fashion', 'Home & Living', 'Accessories', 'Fitness'];

export default function ShopPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [brands, setBrands] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const search = searchParams.get('search') || '';
  const category = searchParams.get('category') || 'all';
  const brand = searchParams.get('brand') || 'all';
  const minPrice = searchParams.get('minPrice') || '';
  const maxPrice = searchParams.get('maxPrice') || '';
  const minRating = searchParams.get('minRating') || '';
  const inStock = searchParams.get('inStock') === 'true';
  const featured = searchParams.get('featured') === 'true';
  const sort = searchParams.get('sort') || 'newest';
  const page = Number(searchParams.get('page')) || 1;

  const [localSearch, setLocalSearch] = useState(search);
  const [localMin, setLocalMin] = useState(minPrice);
  const [localMax, setLocalMax] = useState(maxPrice);

  useEffect(() => {
    setLocalSearch(search);
  }, [search]);

  const updateParam = useCallback(
    (updates) => {
      const next = new URLSearchParams(searchParams);
      Object.entries(updates).forEach(([k, v]) => {
        if (v === '' || v === null || v === false || v === 'all') {
          next.delete(k);
        } else {
          next.set(k, String(v));
        }
      });
      if (!('page' in updates)) {
        next.delete('page');
      }
      setSearchParams(next);
    },
    [searchParams, setSearchParams]
  );

  useEffect(() => {
    let active = true;
    setLoading(true);
    const params = new URLSearchParams();
    if (search) params.set('search', search);
    if (category !== 'all') params.set('category', category);
    if (brand !== 'all') params.set('brand', brand);
    if (minPrice) params.set('minPrice', minPrice);
    if (maxPrice) params.set('maxPrice', maxPrice);
    if (minRating) params.set('minRating', minRating);
    if (inStock) params.set('inStock', 'true');
    if (featured) params.set('featured', 'true');
    if (sort) params.set('sort', sort);
    params.set('page', String(page));
    params.set('limit', '12');

    api
      .get(`/products?${params.toString()}`)
      .then(({ data }) => {
        if (!active) return;
        setProducts(data.products || []);
        setBrands(data.brands || []);
        setPagination(data.pagination || { page: 1, pages: 1, total: 0 });
      })
      .catch(() => {
        if (active) setProducts([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [search, category, brand, minPrice, maxPrice, minRating, inStock, featured, sort, page]);

  const resetFilters = () => {
    setLocalSearch('');
    setLocalMin('');
    setLocalMax('');
    setSearchParams({});
  };

  const applyPrice = (e) => {
    e.preventDefault();
    updateParam({ minPrice: localMin, maxPrice: localMax });
  };

  const activeFilterCount = [
    category !== 'all',
    brand !== 'all',
    Boolean(minPrice || maxPrice),
    Boolean(minRating),
    inStock,
    featured,
    Boolean(search),
  ].filter(Boolean).length;

  const filterPanel = (
    <div className="space-y-7">
      {/* Search inside filters */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          updateParam({ search: localSearch.trim() });
        }}
        className="relative"
      >
        <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
        <input
          type="text"
          value={localSearch}
          onChange={(e) => setLocalSearch(e.target.value)}
          placeholder="Search catalog..."
          className="input-field pl-10 pr-8"
        />
        {localSearch && (
          <button
            type="button"
            onClick={() => {
              setLocalSearch('');
              updateParam({ search: '' });
            }}
            className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-full p-1 text-neutral-400 hover:text-ink"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}
      </form>

      {/* Categories */}
      <div>
        <h3 className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
          Category
        </h3>
        <div className="mt-3 flex flex-col gap-1">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => updateParam({ category: cat })}
              className={`rounded-xl px-3 py-2 text-left text-sm transition ${
                category === cat
                  ? 'bg-ink font-semibold text-white'
                  : 'text-neutral-600 hover:bg-neutral-200/60 hover:text-ink'
              }`}
            >
              {cat === 'all' ? 'All Categories' : cat}
            </button>
          ))}
        </div>
      </div>

      {/* Price Range */}
      <div>
        <h3 className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
          Price Range
        </h3>
        <form onSubmit={applyPrice} className="mt-3 space-y-2.5">
          <div className="grid grid-cols-2 gap-2">
            <input
              type="number"
              min="0"
              placeholder="Min $"
              value={localMin}
              onChange={(e) => setLocalMin(e.target.value)}
              className="input-field py-2 text-xs"
            />
            <input
              type="number"
              min="0"
              placeholder="Max $"
              value={localMax}
              onChange={(e) => setLocalMax(e.target.value)}
              className="input-field py-2 text-xs"
            />
          </div>
          <button type="submit" className="btn-secondary w-full py-2 text-xs">
            Apply Price
          </button>
        </form>
      </div>

      {/* Brand */}
      {brands.length > 0 && (
        <div>
          <h3 className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
            Brand
          </h3>
          <select
            value={brand}
            onChange={(e) => updateParam({ brand: e.target.value })}
            className="input-field mt-3 py-2 text-sm"
          >
            <option value="all">All Brands</option>
            {brands.map((b) => (
              <option key={b} value={b}>
                {b}
              </option>
            ))}
          </select>
        </div>
      )}

      {/* Rating */}
      <div>
        <h3 className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
          Minimum Rating
        </h3>
        <div className="mt-3 flex flex-wrap gap-2">
          {[
            { label: 'Any', val: '' },
            { label: '4★+', val: '4' },
            { label: '4.5★+', val: '4.5' },
          ].map((opt) => (
            <button
              key={opt.label}
              type="button"
              onClick={() => updateParam({ minRating: opt.val })}
              className={`rounded-full border px-3.5 py-1.5 text-xs font-medium transition ${
                minRating === opt.val
                  ? 'border-ink bg-ink text-white'
                  : 'border-neutral-200 bg-white text-neutral-600 hover:border-ink'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Availability & Featured */}
      <div className="space-y-2.5 border-t border-neutral-200 pt-5">
        <label className="flex cursor-pointer items-center gap-2.5 text-sm text-neutral-700">
          <input
            type="checkbox"
            checked={inStock}
            onChange={(e) => updateParam({ inStock: e.target.checked })}
            className="h-4 w-4 rounded border-neutral-300 accent-ink"
          />
          In stock only
        </label>
        <label className="flex cursor-pointer items-center gap-2.5 text-sm text-neutral-700">
          <input
            type="checkbox"
            checked={featured}
            onChange={(e) => updateParam({ featured: e.target.checked })}
            className="h-4 w-4 rounded border-neutral-300 accent-ink"
          />
          Featured picks only
        </label>
      </div>

      {activeFilterCount > 0 && (
        <button
          type="button"
          onClick={resetFilters}
          className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-neutral-200 py-2 text-xs font-semibold text-neutral-600 transition hover:bg-neutral-100 hover:text-ink"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Clear all filters ({activeFilterCount})
        </button>
      )}
    </div>
  );

  return (
    <div className="container-page py-10">
      {/* Page Header */}
      <div className="flex flex-col justify-between gap-4 border-b border-neutral-200 pb-6 md:flex-row md:items-end">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-accent">
            Catalog
          </p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight text-ink">
            {category === 'all' ? 'All Products' : category}
          </h1>
          <p className="mt-1 text-sm text-neutral-500">
            {loading
              ? 'Loading catalog...'
              : `${pagination.total} ${pagination.total === 1 ? 'product' : 'products'} found`}
            {search ? ` for "${search}"` : ''}
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setMobileFiltersOpen(true)}
            className="btn-secondary py-2 px-4 text-xs lg:hidden"
          >
            <SlidersHorizontal className="h-4 w-4" />
            Filters {activeFilterCount > 0 && `(${activeFilterCount})`}
          </button>

          <div className="flex items-center gap-2">
            <label htmlFor="sort" className="hidden text-xs font-medium text-neutral-500 sm:block">
              Sort by
            </label>
            <select
              id="sort"
              value={sort}
              onChange={(e) => updateParam({ sort: e.target.value })}
              className="rounded-full border border-neutral-200 bg-white px-4 py-2 text-xs font-semibold text-ink focus:border-ink focus:outline-none"
            >
              <option value="newest">Newest</option>
              <option value="popular">Most Popular</option>
              <option value="rating">Highest Rated</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
            </select>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="mt-8 grid gap-10 lg:grid-cols-12">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:col-span-3 lg:block">{filterPanel}</aside>

        {/* Product Grid */}
        <div className="lg:col-span-9">
          {loading ? (
            <div className="grid grid-cols-2 gap-x-5 gap-y-10 sm:grid-cols-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <SkeletonCard key={i} />
              ))}
            </div>
          ) : products.length === 0 ? (
            <EmptyState
              icon={Search}
              title="No matching products"
              description="Try adjusting your filters or clearing your search query to browse the full catalog."
              actionLabel="Reset Filters"
              onAction={resetFilters}
            />
          ) : (
            <>
              <div className="grid grid-cols-2 gap-x-5 gap-y-10 sm:grid-cols-3">
                {products.map((p) => (
                  <ProductCard key={p._id} product={p} />
                ))}
              </div>

              {/* Pagination */}
              {pagination.pages > 1 && (
                <div className="mt-12 flex items-center justify-center gap-2">
                  {Array.from({ length: pagination.pages }).map((_, idx) => {
                    const num = idx + 1;
                    return (
                      <button
                        key={num}
                        type="button"
                        onClick={() => updateParam({ page: num })}
                        className={`h-10 w-10 rounded-full text-sm font-semibold transition ${
                          pagination.page === num
                            ? 'bg-ink text-white'
                            : 'border border-neutral-200 bg-white text-neutral-600 hover:border-ink'
                        }`}
                      >
                        {num}
                      </button>
                    );
                  })}
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* Mobile Filters Drawer */}
      {mobileFiltersOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="absolute inset-0 bg-ink/40 backdrop-blur-[2px]"
            onClick={() => setMobileFiltersOpen(false)}
          />
          <div className="relative z-10 flex h-full w-full max-w-xs flex-col bg-canvas p-6 shadow-2xl">
            <div className="mb-6 flex items-center justify-between">
              <h2 className="text-lg font-bold text-ink">Filters</h2>
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                className="rounded-full p-2 hover:bg-neutral-200"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto pr-1">{filterPanel}</div>
            <button
              type="button"
              onClick={() => setMobileFiltersOpen(false)}
              className="btn-primary mt-4 w-full"
            >
              Show {pagination.total} Results
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

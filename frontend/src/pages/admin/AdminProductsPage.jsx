import { useEffect, useState, useCallback } from 'react';
import { Plus, Pencil, Trash2, X } from 'lucide-react';
import api from '../../lib/api';
import { useToast } from '../../context/ToastContext';
import { formatCurrency } from '../../lib/format';
import ProductImage from '../../components/ProductImage';

const CATEGORIES = ['Electronics', 'Fashion', 'Home & Living', 'Accessories', 'Fitness'];

const EMPTY_FORM = {
  name: '',
  brand: '',
  category: 'Electronics',
  sku: '',
  price: '',
  compareAtPrice: '',
  stock: '10',
  shortDescription: '',
  description: '',
  images: '',
  variantLabel: '',
  variantOptions: '',
  featured: false,
  isNewArrival: false,
};

export default function AdminProductsPage() {
  const { showToast } = useToast();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  const loadProducts = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/products?limit=48&includeInactive=true');
      setProducts(data.products || []);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  const openCreate = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setModalOpen(true);
  };

  const openEdit = (product) => {
    setEditingId(product._id);
    setForm({
      name: product.name,
      brand: product.brand,
      category: product.category,
      sku: product.sku,
      price: String(product.price),
      compareAtPrice: product.compareAtPrice ? String(product.compareAtPrice) : '',
      stock: String(product.stock),
      shortDescription: product.shortDescription || '',
      description: product.description || '',
      images: (product.images || []).join('\n'),
      variantLabel: product.variantLabel || '',
      variantOptions: (product.variantOptions || []).join(', '),
      featured: Boolean(product.featured),
      isNewArrival: Boolean(product.isNewArrival),
    });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    const payload = {
      name: form.name,
      brand: form.brand,
      category: form.category,
      sku: form.sku,
      price: Number(form.price),
      compareAtPrice: form.compareAtPrice ? Number(form.compareAtPrice) : null,
      stock: Number(form.stock),
      shortDescription: form.shortDescription || form.description.slice(0, 140),
      description: form.description,
      images: form.images
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean),
      variantLabel: form.variantLabel,
      variantOptions: form.variantOptions
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      featured: form.featured,
      isNewArrival: form.isNewArrival,
    };

    try {
      if (editingId) {
        await api.put(`/products/${editingId}`, payload);
        showToast('Product updated.');
      } else {
        await api.post('/products', payload);
        showToast('Product created.');
      }
      setModalOpen(false);
      await loadProducts();
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (product) => {
    if (!window.confirm(`Delete "${product.name}"? This cannot be undone.`)) return;
    try {
      await api.delete(`/products/${product._id}`);
      showToast('Product deleted.', 'info');
      await loadProducts();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-ink">Products</h1>
          <p className="mt-1 text-sm text-neutral-500">
            Create, edit, and monitor inventory across your catalog.
          </p>
        </div>
        <button type="button" onClick={openCreate} className="btn-primary py-2.5 text-xs">
          <Plus className="h-4 w-4" /> Add Product
        </button>
      </div>

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-neutral-200 bg-canvas text-[11px] uppercase tracking-wider text-neutral-500">
              <tr>
                <th className="px-5 py-3.5 font-semibold">Product</th>
                <th className="px-5 py-3.5 font-semibold">Category</th>
                <th className="px-5 py-3.5 font-semibold">SKU</th>
                <th className="px-5 py-3.5 font-semibold">Price</th>
                <th className="px-5 py-3.5 font-semibold">Stock</th>
                <th className="px-5 py-3.5 text-right font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-5 py-10 text-center text-sm text-neutral-400">
                    Loading products...
                  </td>
                </tr>
              ) : (
                products.map((p) => (
                  <tr key={p._id} className="hover:bg-canvas/60">
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <ProductImage
                          src={p.images?.[0]}
                          alt={p.name}
                          className="h-11 w-11 shrink-0 rounded-lg"
                        />
                        <div>
                          <p className="font-semibold text-ink">{p.name}</p>
                          <p className="text-xs text-neutral-400">{p.brand}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3.5 text-xs text-neutral-600">{p.category}</td>
                    <td className="px-5 py-3.5 font-mono text-xs text-neutral-500">{p.sku}</td>
                    <td className="px-5 py-3.5 text-sm font-semibold text-ink">
                      {formatCurrency(p.price)}
                    </td>
                    <td className="px-5 py-3.5">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                          p.stock > 7
                            ? 'bg-emerald-50 text-emerald-700'
                            : p.stock > 0
                              ? 'bg-amber-50 text-amber-700'
                              : 'bg-rose-50 text-rose-700'
                        }`}
                      >
                        {p.stock}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => openEdit(p)}
                          className="rounded-full p-2 text-neutral-500 hover:bg-neutral-100 hover:text-ink"
                          aria-label="Edit product"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(p)}
                          className="rounded-full p-2 text-neutral-500 hover:bg-rose-50 hover:text-rose-600"
                          aria-label="Delete product"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create / Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-ink/50 backdrop-blur-[2px]"
            onClick={() => setModalOpen(false)}
          />
          <form
            onSubmit={handleSave}
            className="relative z-10 max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl sm:p-8"
          >
            <div className="flex items-center justify-between border-b border-neutral-100 pb-4">
              <h2 className="text-xl font-bold text-ink">
                {editingId ? 'Edit Product' : 'New Product'}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-full p-2 hover:bg-neutral-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="label-text">Product Name *</label>
                <input
                  required
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="input-field"
                />
              </div>
              <div>
                <label className="label-text">Brand *</label>
                <input
                  required
                  type="text"
                  value={form.brand}
                  onChange={(e) => setForm({ ...form, brand: e.target.value })}
                  className="input-field"
                />
              </div>
              <div>
                <label className="label-text">Category *</label>
                <select
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                  className="input-field"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="label-text">SKU *</label>
                <input
                  required
                  type="text"
                  value={form.sku}
                  onChange={(e) => setForm({ ...form, sku: e.target.value })}
                  className="input-field font-mono uppercase"
                />
              </div>
              <div>
                <label className="label-text">Stock *</label>
                <input
                  required
                  min="0"
                  type="number"
                  value={form.stock}
                  onChange={(e) => setForm({ ...form, stock: e.target.value })}
                  className="input-field"
                />
              </div>
              <div>
                <label className="label-text">Price ($) *</label>
                <input
                  required
                  min="0"
                  step="0.01"
                  type="number"
                  value={form.price}
                  onChange={(e) => setForm({ ...form, price: e.target.value })}
                  className="input-field"
                />
              </div>
              <div>
                <label className="label-text">Compare-At Price ($)</label>
                <input
                  min="0"
                  step="0.01"
                  type="number"
                  value={form.compareAtPrice}
                  onChange={(e) => setForm({ ...form, compareAtPrice: e.target.value })}
                  className="input-field"
                />
              </div>
              <div>
                <label className="label-text">Variant Label (e.g., Size)</label>
                <input
                  type="text"
                  value={form.variantLabel}
                  onChange={(e) => setForm({ ...form, variantLabel: e.target.value })}
                  className="input-field"
                />
              </div>
              <div>
                <label className="label-text">Variant Options (comma separated)</label>
                <input
                  type="text"
                  value={form.variantOptions}
                  onChange={(e) => setForm({ ...form, variantOptions: e.target.value })}
                  placeholder="S, M, L, XL"
                  className="input-field"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="label-text">Image URLs (one per line) *</label>
                <textarea
                  required
                  rows={2}
                  value={form.images}
                  onChange={(e) => setForm({ ...form, images: e.target.value })}
                  placeholder="https://images.unsplash.com/..."
                  className="input-field font-mono text-xs"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="label-text">Short Description</label>
                <input
                  type="text"
                  value={form.shortDescription}
                  onChange={(e) => setForm({ ...form, shortDescription: e.target.value })}
                  className="input-field"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="label-text">Full Description *</label>
                <textarea
                  required
                  rows={3}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="input-field"
                />
              </div>
              <div className="flex items-center gap-6 sm:col-span-2">
                <label className="flex cursor-pointer items-center gap-2 text-sm text-neutral-700">
                  <input
                    type="checkbox"
                    checked={form.featured}
                    onChange={(e) => setForm({ ...form, featured: e.target.checked })}
                    className="h-4 w-4 accent-ink"
                  />
                  Featured on homepage
                </label>
                <label className="flex cursor-pointer items-center gap-2 text-sm text-neutral-700">
                  <input
                    type="checkbox"
                    checked={form.isNewArrival}
                    onChange={(e) => setForm({ ...form, isNewArrival: e.target.checked })}
                    className="h-4 w-4 accent-ink"
                  />
                  Mark as new arrival
                </label>
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-2 border-t border-neutral-100 pt-5">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="btn-secondary py-2.5 text-xs"
              >
                Cancel
              </button>
              <button type="submit" disabled={saving} className="btn-primary py-2.5 text-xs">
                {saving ? 'Saving...' : editingId ? 'Save Changes' : 'Create Product'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

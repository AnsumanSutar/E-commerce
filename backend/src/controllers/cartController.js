import User from '../models/User.js';
import Product from '../models/Product.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

async function getFormattedCart(userId) {
  const user = await User.findById(userId).populate(
    'cart.product',
    'name slug price compareAtPrice images stock brand category variantLabel variantOptions isActive'
  );
  if (!user) return [];

  const validItems = user.cart.filter((item) => item.product && item.product.isActive);
  if (validItems.length !== user.cart.length) {
    user.cart = validItems;
    await user.save();
  }

  return validItems.map((item) => ({
    _id: item._id,
    product: item.product,
    quantity: Math.min(item.quantity, Math.max(1, item.product.stock)),
    variant: item.variant || '',
  }));
}

export const getCart = asyncHandler(async (req, res) => {
  const items = await getFormattedCart(req.user._id);
  res.json({ success: true, items });
});

export const addToCart = asyncHandler(async (req, res) => {
  const { productId, quantity = 1, variant = '' } = req.body;
  const qty = Math.max(1, Math.min(99, Number(quantity) || 1));

  const product = await Product.findById(productId);
  if (!product || !product.isActive) {
    throw new ApiError(404, 'Product not found.');
  }
  if (product.stock < 1) {
    throw new ApiError(400, 'This item is currently out of stock.');
  }

  const user = await User.findById(req.user._id);
  const existing = user.cart.find(
    (item) => String(item.product) === String(productId) && (item.variant || '') === variant
  );

  if (existing) {
    existing.quantity = Math.min(product.stock, existing.quantity + qty);
  } else {
    user.cart.push({
      product: product._id,
      quantity: Math.min(product.stock, qty),
      variant,
    });
  }

  await user.save();
  const items = await getFormattedCart(user._id);
  res.json({ success: true, items });
});

export const updateCartItem = asyncHandler(async (req, res) => {
  const { productId, variant = '', quantity } = req.body;
  const qty = Number(quantity);

  const user = await User.findById(req.user._id);
  const idx = user.cart.findIndex(
    (item) => String(item.product) === String(productId) && (item.variant || '') === variant
  );
  if (idx === -1) {
    throw new ApiError(404, 'Item not found in cart.');
  }

  if (qty <= 0) {
    user.cart.splice(idx, 1);
  } else {
    const product = await Product.findById(productId);
    if (!product) {
      user.cart.splice(idx, 1);
    } else {
      user.cart[idx].quantity = Math.min(product.stock, Math.min(99, qty));
    }
  }

  await user.save();
  const items = await getFormattedCart(user._id);
  res.json({ success: true, items });
});

export const removeCartItem = asyncHandler(async (req, res) => {
  const { productId } = req.params;
  const variant = req.query.variant || '';

  const user = await User.findById(req.user._id);
  user.cart = user.cart.filter(
    (item) => !(String(item.product) === String(productId) && (item.variant || '') === variant)
  );
  await user.save();

  const items = await getFormattedCart(user._id);
  res.json({ success: true, items });
});

export const clearCart = asyncHandler(async (req, res) => {
  await User.findByIdAndUpdate(req.user._id, { $set: { cart: [] } });
  res.json({ success: true, items: [] });
});

export const mergeCart = asyncHandler(async (req, res) => {
  const { items = [] } = req.body;
  if (!Array.isArray(items) || items.length === 0) {
    const current = await getFormattedCart(req.user._id);
    return res.json({ success: true, items: current });
  }

  const user = await User.findById(req.user._id);
  for (const incoming of items) {
    const productId = incoming.productId || incoming.product?._id;
    const qty = Math.max(1, Number(incoming.quantity) || 1);
    const variant = incoming.variant || '';
    if (!productId) continue;

    const product = await Product.findById(productId);
    if (!product || !product.isActive || product.stock < 1) continue;

    const existing = user.cart.find(
      (i) => String(i.product) === String(product._id) && (i.variant || '') === variant
    );
    if (existing) {
      existing.quantity = Math.min(product.stock, Math.max(existing.quantity, qty));
    } else {
      user.cart.push({
        product: product._id,
        quantity: Math.min(product.stock, qty),
        variant,
      });
    }
  }

  await user.save();
  const merged = await getFormattedCart(user._id);
  res.json({ success: true, items: merged });
});

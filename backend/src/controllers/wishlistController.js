import User from '../models/User.js';
import Product from '../models/Product.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const getWishlist = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).populate(
    'wishlist',
    'name slug price compareAtPrice images rating numReviews stock brand category variantLabel variantOptions isActive'
  );
  const products = (user?.wishlist || []).filter((p) => p && p.isActive);
  res.json({ success: true, products });
});

export const toggleWishlist = asyncHandler(async (req, res) => {
  const { productId } = req.params;
  const product = await Product.findById(productId);
  if (!product) {
    throw new ApiError(404, 'Product not found.');
  }

  const user = await User.findById(req.user._id);
  const idx = user.wishlist.findIndex((id) => String(id) === String(productId));
  let added = false;

  if (idx === -1) {
    user.wishlist.push(product._id);
    added = true;
  } else {
    user.wishlist.splice(idx, 1);
  }

  await user.save();
  await user.populate(
    'wishlist',
    'name slug price compareAtPrice images rating numReviews stock brand category variantLabel variantOptions isActive'
  );

  res.json({
    success: true,
    added,
    products: user.wishlist.filter((p) => p && p.isActive),
  });
});

import mongoose from 'mongoose';
import Review from '../models/Review.js';
import Product from '../models/Product.js';
import Order from '../models/Order.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const getProductReviews = asyncHandler(async (req, res) => {
  const { productId } = req.params;
  if (!mongoose.Types.ObjectId.isValid(productId)) {
    throw new ApiError(400, 'Invalid product ID.');
  }

  const [reviews, distributionAgg] = await Promise.all([
    Review.find({ product: productId })
      .populate('user', 'name')
      .sort({ createdAt: -1 })
      .lean(),
    Review.aggregate([
      { $match: { product: new mongoose.Types.ObjectId(productId) } },
      { $group: { _id: '$rating', count: { $sum: 1 } } },
    ]),
  ]);

  const distribution = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
  for (const row of distributionAgg) {
    distribution[row._id] = row.count;
  }

  res.json({ success: true, reviews, distribution });
});

export const createOrUpdateReview = asyncHandler(async (req, res) => {
  const { productId } = req.params;
  const { rating, title, comment } = req.body;

  const product = await Product.findById(productId);
  if (!product) {
    throw new ApiError(404, 'Product not found.');
  }

  const numericRating = Number(rating);
  if (!numericRating || numericRating < 1 || numericRating > 5) {
    throw new ApiError(400, 'Please select a rating between 1 and 5 stars.');
  }
  if (!title?.trim() || !comment?.trim()) {
    throw new ApiError(400, 'Review title and comment are required.');
  }

  const hasPurchased = await Order.exists({
    user: req.user._id,
    'items.product': product._id,
    orderStatus: { $ne: 'cancelled' },
  });

  let review = await Review.findOne({ product: product._id, user: req.user._id });
  if (review) {
    review.rating = numericRating;
    review.title = title.trim();
    review.comment = comment.trim();
    review.verifiedPurchase = Boolean(hasPurchased);
    await review.save();
  } else {
    review = await Review.create({
      product: product._id,
      user: req.user._id,
      rating: numericRating,
      title: title.trim(),
      comment: comment.trim(),
      verifiedPurchase: Boolean(hasPurchased),
    });
  }

  await Review.recalculateRating(product._id);
  const updatedProduct = await Product.findById(product._id).select('rating numReviews').lean();
  await review.populate('user', 'name');

  res.status(201).json({
    success: true,
    review,
    productRating: updatedProduct,
  });
});

export const deleteReview = asyncHandler(async (req, res) => {
  const review = await Review.findById(req.params.reviewId);
  if (!review) {
    throw new ApiError(404, 'Review not found.');
  }

  const isOwner = String(review.user) === String(req.user._id);
  const isAdmin = req.user.role === 'admin';
  if (!isOwner && !isAdmin) {
    throw new ApiError(403, 'You can only delete your own review.');
  }

  const productId = review.product;
  await review.deleteOne();
  await Review.recalculateRating(productId);
  const updatedProduct = await Product.findById(productId).select('rating numReviews').lean();

  res.json({
    success: true,
    message: 'Review deleted.',
    productRating: updatedProduct,
  });
});

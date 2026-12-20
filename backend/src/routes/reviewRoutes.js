import express from 'express';
import {
  getProductReviews,
  createOrUpdateReview,
  deleteReview,
} from '../controllers/reviewController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.get('/product/:productId', getProductReviews);
router.post('/product/:productId', protect, createOrUpdateReview);
router.delete('/:reviewId', protect, deleteReview);

export default router;

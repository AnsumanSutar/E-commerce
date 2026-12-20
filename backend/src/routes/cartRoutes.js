import express from 'express';
import {
  getCart,
  addToCart,
  updateCartItem,
  removeCartItem,
  clearCart,
  mergeCart,
} from '../controllers/cartController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.use(protect);
router.get('/', getCart);
router.post('/', addToCart);
router.post('/merge', mergeCart);
router.put('/', updateCartItem);
router.delete('/', clearCart);
router.delete('/:productId', removeCartItem);

export default router;

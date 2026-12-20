import crypto from 'crypto';
import Order from '../models/Order.js';
import Product from '../models/Product.js';
import User from '../models/User.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const FREE_SHIPPING_THRESHOLD = 100;
const FLAT_SHIPPING_FEE = 9.99;
const TAX_RATE = 0.08;

function generateOrderNumber() {
  const year = new Date().getFullYear();
  const rand = crypto.randomBytes(2).toString('hex').toUpperCase();
  const num = Math.floor(1000 + Math.random() * 9000);
  return `KVA-${year}-${num}${rand.slice(0, 2)}`;
}

export const createOrder = asyncHandler(async (req, res) => {
  const { items, shippingAddress, paymentMethod, paymentMeta = {}, notes = '' } = req.body;

  if (!Array.isArray(items) || items.length === 0) {
    throw new ApiError(400, 'Your order must include at least one item.');
  }

  const requiredAddress = ['fullName', 'phone', 'street', 'city', 'state', 'postalCode'];
  for (const field of requiredAddress) {
    if (!shippingAddress?.[field] || !String(shippingAddress[field]).trim()) {
      throw new ApiError(400, `Shipping address field "${field}" is required.`);
    }
  }

  if (!['card', 'upi', 'cod'].includes(paymentMethod)) {
    throw new ApiError(400, 'Invalid payment method selected.');
  }

  // Recompute prices and validate stock server-side (never trust client prices)
  const verifiedItems = [];
  let subtotal = 0;

  for (const entry of items) {
    const productId = entry.productId || entry.product;
    const qty = Math.max(1, Math.min(99, Number(entry.quantity) || 1));
    const product = await Product.findById(productId);
    if (!product || !product.isActive) {
      throw new ApiError(404, 'One of the products in your cart is no longer available.');
    }
    if (product.stock < qty) {
      throw new ApiError(
        400,
        `Only ${product.stock} unit(s) of "${product.name}" remain in stock.`
      );
    }

    verifiedItems.push({
      product: product._id,
      name: product.name,
      slug: product.slug,
      image: product.images[0],
      price: product.price,
      quantity: qty,
      variant: entry.variant || '',
    });
    subtotal += product.price * qty;
  }

  subtotal = Math.round(subtotal * 100) / 100;
  const shippingFee = subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : FLAT_SHIPPING_FEE;
  const tax = Math.round(subtotal * TAX_RATE * 100) / 100;
  const total = Math.round((subtotal + shippingFee + tax) * 100) / 100;

  // Decrement stock
  for (const item of verifiedItems) {
    await Product.findByIdAndUpdate(item.product, {
      $inc: { stock: -item.quantity },
    });
  }

  const transactionId = `TXN-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;
  const paymentLabel =
    paymentMethod === 'card'
      ? `Card ending in ${String(paymentMeta.last4 || '4242').slice(-4)}`
      : paymentMethod === 'upi'
        ? `UPI (${paymentMeta.upiId || 'demo@upi'})`
        : 'Cash on Delivery';

  const order = await Order.create({
    orderNumber: generateOrderNumber(),
    user: req.user._id,
    items: verifiedItems,
    shippingAddress: {
      fullName: shippingAddress.fullName.trim(),
      phone: shippingAddress.phone.trim(),
      street: shippingAddress.street.trim(),
      city: shippingAddress.city.trim(),
      state: shippingAddress.state.trim(),
      postalCode: shippingAddress.postalCode.trim(),
      country: (shippingAddress.country || 'United States').trim(),
    },
    paymentMethod,
    paymentStatus: paymentMethod === 'cod' ? 'pending' : 'paid',
    paymentDetails: {
      transactionId,
      label: paymentLabel,
    },
    subtotal,
    shippingFee,
    tax,
    total,
    orderStatus: 'processing',
    statusHistory: [
      {
        status: 'processing',
        note: 'Order placed and awaiting fulfillment.',
      },
    ],
    notes: String(notes || '').trim(),
  });

  // Clear user's persisted cart after successful checkout
  await User.findByIdAndUpdate(req.user._id, { $set: { cart: [] } });

  res.status(201).json({ success: true, order });
});

export const getMyOrders = asyncHandler(async (req, res) => {
  const orders = await Order.find({ user: req.user._id })
    .sort({ createdAt: -1 })
    .lean();
  res.json({ success: true, orders });
});

export const getOrderById = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id).populate('user', 'name email').lean();
  if (!order) {
    throw new ApiError(404, 'Order not found.');
  }

  const isOwner = String(order.user._id) === String(req.user._id);
  const isAdmin = req.user.role === 'admin';
  if (!isOwner && !isAdmin) {
    throw new ApiError(403, 'You do not have access to this order.');
  }

  res.json({ success: true, order });
});

export const cancelOrder = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id);
  if (!order) {
    throw new ApiError(404, 'Order not found.');
  }

  const isOwner = String(order.user) === String(req.user._id);
  const isAdmin = req.user.role === 'admin';
  if (!isOwner && !isAdmin) {
    throw new ApiError(403, 'You do not have access to this order.');
  }

  if (!['processing', 'packed'].includes(order.orderStatus)) {
    throw new ApiError(400, 'Orders that have already shipped cannot be cancelled.');
  }

  order.orderStatus = 'cancelled';
  if (order.paymentStatus === 'paid') {
    order.paymentStatus = 'refunded';
  }
  order.statusHistory.push({
    status: 'cancelled',
    note: req.body?.reason || 'Cancelled by customer.',
  });

  // Restore inventory
  for (const item of order.items) {
    await Product.findByIdAndUpdate(item.product, {
      $inc: { stock: item.quantity },
    });
  }

  await order.save();
  res.json({ success: true, order });
});

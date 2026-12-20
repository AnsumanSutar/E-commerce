import Order from '../models/Order.js';
import Product from '../models/Product.js';
import User from '../models/User.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const getDashboardStats = asyncHandler(async (_req, res) => {
  const [
    totalProducts,
    totalUsers,
    totalOrders,
    lowStockProducts,
    revenueAgg,
    statusBreakdown,
    categoryBreakdown,
    recentOrders,
  ] = await Promise.all([
    Product.countDocuments({}),
    User.countDocuments({}),
    Order.countDocuments({}),
    Product.find({ stock: { $lte: 8 } })
      .sort({ stock: 1 })
      .limit(6)
      .select('name sku stock category price images')
      .lean(),
    Order.aggregate([
      { $match: { orderStatus: { $ne: 'cancelled' } } },
      {
        $group: {
          _id: null,
          totalRevenue: { $sum: '$total' },
          avgOrderValue: { $avg: '$total' },
          paidOrders: { $sum: 1 },
        },
      },
    ]),
    Order.aggregate([
      { $group: { _id: '$orderStatus', count: { $sum: 1 } } },
    ]),
    Product.aggregate([
      { $match: { isActive: true } },
      {
        $group: {
          _id: '$category',
          count: { $sum: 1 },
          inventoryValue: { $sum: { $multiply: ['$price', '$stock'] } },
        },
      },
      { $sort: { count: -1 } },
    ]),
    Order.find({})
      .populate('user', 'name email')
      .sort({ createdAt: -1 })
      .limit(6)
      .lean(),
  ]);

  const revenue = revenueAgg[0] || { totalRevenue: 0, avgOrderValue: 0, paidOrders: 0 };

  res.json({
    success: true,
    stats: {
      totalRevenue: Math.round(revenue.totalRevenue * 100) / 100,
      avgOrderValue: Math.round(revenue.avgOrderValue * 100) / 100,
      totalOrders,
      totalProducts,
      totalUsers,
      statusBreakdown: statusBreakdown.reduce((acc, row) => {
        acc[row._id] = row.count;
        return acc;
      }, {}),
      categoryBreakdown,
      lowStockProducts,
      recentOrders,
    },
  });
});

export const getAllOrders = asyncHandler(async (req, res) => {
  const { status } = req.query;
  const filter = status && status !== 'all' ? { orderStatus: status } : {};

  const orders = await Order.find(filter)
    .populate('user', 'name email')
    .sort({ createdAt: -1 })
    .lean();

  res.json({ success: true, orders });
});

export const updateOrderStatus = asyncHandler(async (req, res) => {
  const { status, note } = req.body;
  const allowed = ['processing', 'packed', 'shipped', 'delivered', 'cancelled'];
  if (!allowed.includes(status)) {
    throw new ApiError(400, 'Invalid order status.');
  }

  const order = await Order.findById(req.params.id);
  if (!order) {
    throw new ApiError(404, 'Order not found.');
  }

  const prevStatus = order.orderStatus;
  order.orderStatus = status;

  if (status === 'delivered' && order.paymentMethod === 'cod') {
    order.paymentStatus = 'paid';
  }
  if (status === 'cancelled' && prevStatus !== 'cancelled') {
    if (order.paymentStatus === 'paid') {
      order.paymentStatus = 'refunded';
    }
    for (const item of order.items) {
      await Product.findByIdAndUpdate(item.product, {
        $inc: { stock: item.quantity },
      });
    }
  }

  order.statusHistory.push({
    status,
    note: note || `Order status updated to ${status}.`,
  });

  await order.save();
  await order.populate('user', 'name email');

  res.json({ success: true, order });
});

export const getAllUsers = asyncHandler(async (_req, res) => {
  const users = await User.find({})
    .select('name email role phone createdAt wishlist')
    .sort({ createdAt: -1 })
    .lean();

  const orderCounts = await Order.aggregate([
    {
      $group: {
        _id: '$user',
        orderCount: { $sum: 1 },
        totalSpent: { $sum: '$total' },
      },
    },
  ]);

  const statsMap = new Map(orderCounts.map((o) => [String(o._id), o]));
  const enriched = users.map((u) => {
    const stat = statsMap.get(String(u._id));
    return {
      ...u,
      orderCount: stat?.orderCount || 0,
      totalSpent: Math.round((stat?.totalSpent || 0) * 100) / 100,
    };
  });

  res.json({ success: true, users: enriched });
});

export const updateUserRole = asyncHandler(async (req, res) => {
  const { role } = req.body;
  if (!['user', 'admin'].includes(role)) {
    throw new ApiError(400, 'Role must be "user" or "admin".');
  }
  if (String(req.params.id) === String(req.user._id) && role !== 'admin') {
    throw new ApiError(400, 'You cannot remove your own admin privileges.');
  }

  const user = await User.findByIdAndUpdate(
    req.params.id,
    { role },
    { new: true, runValidators: true }
  ).select('name email role phone createdAt');

  if (!user) {
    throw new ApiError(404, 'User not found.');
  }

  res.json({ success: true, user });
});

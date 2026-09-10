const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Product = require('../models/Product');
const Order = require('../models/Order');
const Category = require('../models/Category');
const StoreSettings = require('../models/StoreSettings');
const { protect, admin, isAdminRole, normalizeRole } = require('../middleware/authMiddleware');

// Protect all admin routes
router.use(protect);
router.use(admin);

// @route   GET /api/admin/stats
// @desc    Get dashboard metrics & analytics
// @access  Private / Admin
router.get('/stats', async (req, res, next) => {
  try {
    const totalUsers = await User.countDocuments();
    const totalProducts = await Product.countDocuments();
    const totalCategories = await Category.countDocuments();
    const totalOrders = await Order.countDocuments();

    // Calculate total revenue
    const orders = await Order.find();
    const totalRevenue = orders.reduce((sum, order) => sum + (order.totalPrice || 0), 0);

    // Recent 5 orders
    const recentOrders = await Order.find()
      .populate('user', 'name email avatar')
      .sort({ createdAt: -1 })
      .limit(5);

    // Low stock products (< 5)
    const lowStockProducts = await Product.find({ stock: { $lte: 5 } })
      .select('name price stock category images')
      .limit(6);

    // Top selling products
    const topProducts = await Product.find({ isActive: true })
      .sort({ sold: -1, rating: -1 })
      .limit(5);

    // Orders status distribution
    const statusCounts = {
      Pending: orders.filter((o) => o.orderStatus === 'Pending').length,
      Confirmed: orders.filter((o) => o.orderStatus === 'Confirmed').length,
      Processing: orders.filter((o) => o.orderStatus === 'Processing').length,
      Shipped: orders.filter((o) => o.orderStatus === 'Shipped').length,
      Delivered: orders.filter((o) => o.orderStatus === 'Delivered').length,
      Cancelled: orders.filter((o) => o.orderStatus === 'Cancelled').length,
    };

    res.json({
      success: true,
      data: {
        totalRevenue: Number(totalRevenue.toFixed(2)),
        totalOrders,
        totalProducts,
        totalUsers,
        totalCategories,
        statusCounts,
        recentOrders,
        lowStockProducts,
        topProducts,
      },
    });
  } catch (error) {
    next(error);
  }
});

router.get('/reviews', async (req, res, next) => {
  try {
    const products = await Product.find({ 'reviews.0': { $exists: true } }).select('name reviews');
    const reviews = products.flatMap((product) => product.reviews.map((review) => ({
      _id: review._id,
      productId: product._id,
      productName: product.name,
      name: review.name,
      rating: review.rating,
      comment: review.comment,
      createdAt: review.createdAt,
    })));
    res.json({ success: true, count: reviews.length, data: reviews.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)) });
  } catch (error) {
    next(error);
  }
});

router.delete('/reviews/:productId/:reviewId', async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.productId);
    if (!product) return res.status(404).json({ success: false, message: 'Product not found' });
    product.reviews = product.reviews.filter((review) => review._id.toString() !== req.params.reviewId);
    product.numReviews = product.reviews.length;
    product.rating = product.reviews.length
      ? product.reviews.reduce((total, review) => total + review.rating, 0) / product.reviews.length
      : 0;
    await product.save();
    res.json({ success: true, message: 'Review removed', data: product });
  } catch (error) {
    next(error);
  }
});

router.get('/store-settings', async (req, res, next) => {
  try {
    const settings = await StoreSettings.findOne().sort({ createdAt: 1 });
    res.json({ success: true, data: settings || await StoreSettings.create({}) });
  } catch (error) {
    next(error);
  }
});

router.put('/store-settings', async (req, res, next) => {
  try {
    const settings = await StoreSettings.findOneAndUpdate({}, {
      storeName: req.body.storeName,
      description: req.body.description,
      currency: req.body.currency,
      contactEmail: req.body.contactEmail,
      contactPhone: req.body.contactPhone,
      shippingInformation: req.body.shippingInformation,
      socialLinks: req.body.socialLinks || {},
    }, { new: true, upsert: true, setDefaultsOnInsert: true });
    res.json({ success: true, message: 'Store settings saved', data: settings });
  } catch (error) {
    next(error);
  }
});

// @route   GET /api/admin/users
// @desc    Get all users list
// @access  Private / Admin
router.get('/users', async (req, res, next) => {
  try {
    const users = await User.find().sort({ createdAt: -1 });

    // Attach order count to each user
    const usersWithOrderCount = await Promise.all(
      users.map(async (u) => {
        const orderCount = await Order.countDocuments({ user: u._id });
        return {
          _id: u._id,
          name: u.name,
          email: u.email,
          role: normalizeRole(u.role),
          avatar: u.avatar,
          isActive: u.isActive,
          createdAt: u.createdAt,
          orderCount,
        };
      })
    );

    res.json({ success: true, count: usersWithOrderCount.length, data: usersWithOrderCount });
  } catch (error) {
    next(error);
  }
});

// @route   PUT /api/admin/users/:id
// @desc    Update user role or active status
// @access  Private / Admin
router.put('/users/:id', async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    user.role = isAdminRole(user.role) ? 'admin' : 'user';

    // Safety: prevent demoting/deactivating the last admin
    if (isAdminRole(user.role) && (req.body.role === 'user' || req.body.role === 'USER' || req.body.isActive === false)) {
      const adminCount = await User.countDocuments({ role: { $in: ['admin', 'ADMIN'] }, isActive: true });
      if (adminCount <= 1) {
        return res.status(400).json({
          success: false,
          message: 'Cannot demote or deactivate the only remaining active Administrator!',
        });
      }
    }

    if (req.body.role) user.role = String(req.body.role).toLowerCase() === 'admin' ? 'admin' : 'user';
    if (req.body.isActive !== undefined) user.isActive = req.body.isActive;

    const updatedUser = await user.save();

    res.json({
      success: true,
      message: `User ${updatedUser.name} updated successfully`,
      data: updatedUser,
    });
  } catch (error) {
    next(error);
  }
});

// @route   DELETE /api/admin/users/:id
// @desc    Delete user
// @access  Private / Admin
router.delete('/users/:id', async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    if (user._id.toString() === req.user._id.toString()) {
      return res.status(400).json({
        success: false,
        message: 'You cannot delete your own logged-in admin account!',
      });
    }

    if (isAdminRole(user.role)) {
      const adminCount = await User.countDocuments({ role: { $in: ['admin', 'ADMIN'] } });
      if (adminCount <= 1) {
        return res.status(400).json({
          success: false,
          message: 'Cannot delete the only remaining Administrator account!',
        });
      }
    }

    await User.findByIdAndDelete(req.params.id);

    res.json({
      success: true,
      message: `User ${user.name} removed successfully`,
      data: user,
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;

const express = require('express');
const router = express.Router();
const Order = require('../models/Order');
const Product = require('../models/Product');
const { protect, admin, isAdminRole } = require('../middleware/authMiddleware');

// @route   POST /api/orders
// @desc    Create a new order & deduct stock
// @access  Private
router.post('/', protect, async (req, res, next) => {
  try {
    const {
      orderItems,
      shippingAddress,
      paymentMethod,
      subtotal,
      discount,
      shippingFee,
      totalPrice,
    } = req.body;

    if (!orderItems || orderItems.length === 0) {
      return res.status(400).json({ success: false, message: 'No order items in request' });
    }

    if (!shippingAddress || !shippingAddress.fullName || !shippingAddress.address || !shippingAddress.phone) {
      return res.status(400).json({
        success: false,
        message: 'Please complete all required shipping address fields',
      });
    }

    // Verify stock and calculate
    for (const item of orderItems) {
      const product = await Product.findById(item.product);
      if (product) {
        if (product.stock < item.quantity) {
          return res.status(400).json({
            success: false,
            message: `Insufficient stock for "${product.name}". Only ${product.stock} left.`,
          });
        }
        // Deduct stock and increment sold count
        product.stock = Math.max(0, product.stock - item.quantity);
        product.sold = (product.sold || 0) + item.quantity;
        await product.save();
      }
    }

    const order = await Order.create({
      user: req.user._id,
      orderItems,
      shippingAddress,
      paymentMethod: paymentMethod || 'Cash on Delivery',
      paymentStatus: paymentMethod === 'Demo Online Payment' ? 'Paid' : 'Pending',
      orderStatus: 'Confirmed',
      subtotal: Number(subtotal),
      discount: Number(discount || 0),
      shippingFee: Number(shippingFee || 0),
      totalPrice: Number(totalPrice),
    });

    res.status(201).json({
      success: true,
      message: '🎉 Order placed successfully!',
      data: order,
    });
  } catch (error) {
    next(error);
  }
});

// @route   GET /api/orders/my
// @desc    Get logged in user orders
// @access  Private
router.get('/my', protect, async (req, res, next) => {
  try {
    const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.json({ success: true, count: orders.length, data: orders });
  } catch (error) {
    next(error);
  }
});

// @route   GET /api/orders/:id
// @desc    Get order by ID
// @access  Private
router.get('/:id', protect, async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id).populate('user', 'name email');

    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    // Check if user owns order or is admin
    if (order.user._id.toString() !== req.user._id.toString() && !isAdminRole(req.user.role)) {
      return res.status(403).json({ success: false, message: 'Not authorized to view this order' });
    }

    res.json({ success: true, data: order });
  } catch (error) {
    next(error);
  }
});

// @route   GET /api/orders
// @desc    Get all orders (Admin only)
// @access  Private / Admin
router.get('/', protect, admin, async (req, res, next) => {
  try {
    const orders = await Order.find()
      .populate('user', 'name email avatar')
      .sort({ createdAt: -1 });
    res.json({ success: true, count: orders.length, data: orders });
  } catch (error) {
    next(error);
  }
});

// @route   PUT /api/orders/:id/status
// @desc    Update order status
// @access  Private / Admin
router.put('/:id/status', protect, admin, async (req, res, next) => {
  try {
    const { orderStatus, paymentStatus } = req.body;
    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    if (orderStatus) order.orderStatus = orderStatus;
    if (paymentStatus) order.paymentStatus = paymentStatus;

    const updatedOrder = await order.save();

    res.json({
      success: true,
      message: `Order #${order._id.toString().slice(-6)} updated to ${order.orderStatus}`,
      data: updatedOrder,
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;

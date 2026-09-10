const jwt = require('jsonwebtoken');
const User = require('../models/User');

const JWT_SECRET = process.env.JWT_SECRET || 'novacart_super_secret_jwt_key_2026_production';

const normalizeRole = (role) => (String(role || 'user').toLowerCase() === 'admin' ? 'admin' : 'user');
const isAdminRole = (role) => normalizeRole(role) === 'admin';

// Protect routes - verifies JWT
const protect = async (req, res, next) => {
  let token;

  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    try {
      token = req.headers.authorization.split(' ')[1];

      // Decode token
      const decoded = jwt.verify(token, JWT_SECRET);

      // Attach user to req (excluding password)
      req.user = await User.findById(decoded.id).select('-password');

      if (!req.user) {
        return res.status(401).json({ success: false, message: 'User not found with this token' });
      }

      if (!req.user.isActive) {
        return res.status(403).json({ success: false, message: 'This account has been deactivated' });
      }

      return next();
    } catch (error) {
      console.error('Token verification error:', error.message);
      return res.status(401).json({ success: false, message: 'Not authorized, invalid or expired token' });
    }
  }

  if (!token) {
    return res.status(401).json({ success: false, message: 'Not authorized, no token provided' });
  }
};

// Admin role check middleware
const admin = (req, res, next) => {
  if (req.user && isAdminRole(req.user.role)) {
    return next();
  } else {
    return res.status(403).json({
      success: false,
      message: 'Access denied: Admin privileges required',
    });
  }
};

// Helper to generate JWT Token
const generateToken = (id, role) => {
  return jwt.sign({ id, role }, JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRE || '30d',
  });
};

module.exports = { protect, admin, generateToken, normalizeRole, isAdminRole };

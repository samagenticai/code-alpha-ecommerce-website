require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');
const errorHandler = require('./middleware/errorHandler');

// Route files
const authRoutes = require('./routes/authRoutes');
const productRoutes = require('./routes/productRoutes');
const categoryRoutes = require('./routes/categoryRoutes');
const orderRoutes = require('./routes/orderRoutes');
const adminRoutes = require('./routes/adminRoutes');

// Models for seed endpoint
const User = require('./models/User');
const Product = require('./models/Product');
const Category = require('./models/Category');
const Order = require('./models/Order');

const app = express();
const PORT = process.env.PORT || 5000;

// Connect to MongoDB
connectDB();

// Body parser & CORS
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(
  cors({
    origin: '*',
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);

// Mount API Routes
app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/admin', adminRoutes);

// Health check endpoint
app.get('/api/health', (req, res) => {
  const mongoose = require('mongoose');
  const isDbConnected = mongoose.connection.readyState === 1;
  res.json({
    status: 'OK',
    name: 'NovaCart API',
    database: isDbConnected ? 'Connected to MongoDB' : 'Connecting / Disconnected',
    timestamp: new Date().toISOString(),
  });
});

// Quick seed endpoint
app.post('/api/seed', async (req, res) => {
  try {
    const { exec } = require('child_process');
    exec('node seed.js', (error, stdout, stderr) => {
      if (error) {
        return res.status(500).json({ success: false, message: 'Seed script execution failed', error: error.message });
      }
      res.json({ success: true, message: 'Database reseeded successfully with demo data!', output: stdout });
    });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to trigger seed', error: err.message });
  }
});

// Root route
app.get('/', (req, res) => {
  res.json({
    name: 'NovaCart Full-Stack E-Commerce API',
    version: '1.0.0',
    documentation: {
      auth: '/api/auth',
      products: '/api/products',
      categories: '/api/categories',
      orders: '/api/orders',
      admin: '/api/admin',
      health: '/api/health',
    },
  });
});

// Error handling middleware
app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`🚀 NovaCart API server running on port ${PORT}`);
  console.log(`📡 Endpoints: http://localhost:${PORT}/api/products`);
});

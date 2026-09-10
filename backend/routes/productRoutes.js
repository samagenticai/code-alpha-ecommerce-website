const express = require('express');
const router = express.Router();
const Product = require('../models/Product');
const { protect, admin } = require('../middleware/authMiddleware');

// @route   GET /api/products
// @desc    Get all products with comprehensive search, filters, sort, and pagination
// @access  Public
router.get('/', async (req, res, next) => {
  try {
    const {
      search,
      category,
      brand,
      sku,
      minPrice,
      maxPrice,
      rating,
      inStock,
      featured,
      sortBy,
      page = 1,
      limit = 50,
    } = req.query;

    const query = { isActive: true };

    // Search query across name, description, brand, category
    if (search && search.trim() !== '') {
      const searchRegex = { $regex: search.trim(), $options: 'i' };
      query.$or = [
        { name: searchRegex },
        { description: searchRegex },
        { brand: searchRegex },
        { category: searchRegex },
      ];
    }

    // Category filter
    if (category && category !== 'All') {
      query.category = { $regex: new RegExp(`^${category}$`, 'i') };
    }

    // Brand filter
    if (brand && brand !== 'All') {
      query.brand = { $regex: new RegExp(`^${brand}$`, 'i') };
    }

    // Price range filter
    if (minPrice || maxPrice) {
      query.price = {};
      if (minPrice) query.price.$gte = Number(minPrice);
      if (maxPrice) query.price.$lte = Number(maxPrice);
    }

    // Rating filter
    if (rating) {
      query.rating = { $gte: Number(rating) };
    }

    // In Stock filter
    if (inStock === 'true' || inStock === true) {
      query.stock = { $gt: 0 };
    }

    // Featured filter
    if (featured === 'true' || featured === true) {
      query.featured = true;
    }

    // Sorting
    let sortOption = { createdAt: -1 }; // Default: Newest
    if (sortBy === 'price-low') {
      sortOption = { price: 1 };
    } else if (sortBy === 'price-high') {
      sortOption = { price: -1 };
    } else if (sortBy === 'rating') {
      sortOption = { rating: -1, numReviews: -1 };
    } else if (sortBy === 'popular' || sortBy === 'sold') {
      sortOption = { sold: -1 };
    }

    const pageNum = parseInt(page, 10);
    const limitNum = parseInt(limit, 10);
    const skip = (pageNum - 1) * limitNum;

    const total = await Product.countDocuments(query);
    const products = await Product.find(query)
      .sort(sortOption)
      .skip(skip)
      .limit(limitNum);

    res.json({
      success: true,
      count: products.length,
      total,
      page: pageNum,
      pages: Math.ceil(total / limitNum) || 1,
      data: products,
    });
  } catch (error) {
    next(error);
  }
});

// @route   GET /api/products/featured
// @desc    Get featured products
// @access  Public
router.get('/featured', async (req, res, next) => {
  try {
    const products = await Product.find({ isActive: true, featured: true })
      .sort({ rating: -1 })
      .limit(8);
    res.json({ success: true, count: products.length, data: products });
  } catch (error) {
    next(error);
  }
});

// @route   GET /api/products/:id
// @desc    Get single product by ID or Slug
// @access  Public
router.get('/:id', async (req, res, next) => {
  try {
    let product;
    if (req.params.id.match(/^[0-9a-fA-F]{24}$/)) {
      product = await Product.findById(req.params.id);
    } else {
      product = await Product.findOne({ slug: req.params.id });
    }

    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    res.json({ success: true, data: product });
  } catch (error) {
    next(error);
  }
});

// @route   POST /api/products
// @desc    Create a new product
// @access  Private / Admin
router.post('/', protect, admin, async (req, res, next) => {
  try {
    const {
      name,
      description,
      price,
      oldPrice,
      discount,
      category,
      brand,
      sku,
      images,
      specifications,
      stock,
      featured,
      isActive,
    } = req.body;

    if (!name || price === undefined || !category || !description) {
      return res.status(400).json({
        success: false,
        message: 'Please provide product name, description, price and category',
      });
    }

    const formattedImages =
      Array.isArray(images) && images.length > 0
        ? images.filter((img) => img && img.trim() !== '')
        : [
            'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&auto=format&fit=crop&q=80',
          ];

    const product = await Product.create({
      name,
      description,
      price: Number(price),
      oldPrice: oldPrice ? Number(oldPrice) : 0,
      discount: discount ? Number(discount) : 0,
      category,
      brand: brand || 'NovaCart',
      sku: sku || '',
      images: formattedImages,
      specifications: specifications || {},
      stock: stock !== undefined ? Number(stock) : 15,
      featured: Boolean(featured),
      isActive: isActive !== undefined ? Boolean(isActive) : true,
    });

    res.status(201).json({
      success: true,
      message: 'Product created successfully!',
      data: product,
    });
  } catch (error) {
    next(error);
  }
});

// @route   PUT /api/products/:id
// @desc    Update an existing product
// @access  Private / Admin
router.put('/:id', protect, admin, async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    // Update fields
    const fields = [
      'name',
      'description',
      'price',
      'oldPrice',
      'discount',
      'category',
      'brand',
      'sku',
      'images',
      'specifications',
      'stock',
      'rating',
      'featured',
      'isActive',
    ];

    fields.forEach((field) => {
      if (req.body[field] !== undefined) {
        if (field === 'images' && Array.isArray(req.body.images)) {
          product.images = req.body.images.filter((img) => img && img.trim() !== '');
        } else if (field === 'price' || field === 'oldPrice' || field === 'discount' || field === 'stock' || field === 'rating') {
          product[field] = Number(req.body[field]);
        } else {
          product[field] = req.body[field];
        }
      }
    });

    const updatedProduct = await product.save();

    res.json({
      success: true,
      message: 'Product updated successfully!',
      data: updatedProduct,
    });
  } catch (error) {
    next(error);
  }
});

// @route   DELETE /api/products/:id
// @desc    Delete a product
// @access  Private / Admin
router.delete('/:id', protect, admin, async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    await Product.findByIdAndDelete(req.params.id);

    res.json({
      success: true,
      message: `Product "${product.name}" deleted successfully`,
      data: product,
    });
  } catch (error) {
    next(error);
  }
});

// @route   POST /api/products/:id/reviews
// @desc    Create a product review
// @access  Private
router.post('/:id/reviews', protect, async (req, res, next) => {
  try {
    const { rating, comment } = req.body;
    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    if (!rating || !comment) {
      return res.status(400).json({
        success: false,
        message: 'Please provide rating (1-5) and a review comment',
      });
    }

    // Check if user already reviewed
    const alreadyReviewed = product.reviews.find(
      (r) => r.user && r.user.toString() === req.user._id.toString()
    );

    if (alreadyReviewed) {
      return res.status(400).json({
        success: false,
        message: 'You have already submitted a review for this product',
      });
    }

    const review = {
      user: req.user._id,
      name: req.user.name,
      rating: Number(rating),
      comment: comment.trim(),
    };

    product.reviews.push(review);
    product.numReviews = product.reviews.length;
    product.rating =
      product.reviews.reduce((acc, item) => item.rating + acc, 0) /
      product.reviews.length;

    await product.save();

    res.status(201).json({
      success: true,
      message: 'Review submitted successfully!',
      data: product,
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;

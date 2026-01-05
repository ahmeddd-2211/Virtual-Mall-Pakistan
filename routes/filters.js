const express = require('express');
const router = express.Router();
const Product = require('../models/Product');

// Advanced filter endpoint
router.post('/search', async (req, res) => {
  try {
    const {
      categories,
      brands,
      minPrice,
      maxPrice,
      materials,
      search,
      tags,
      inStock,
      sortBy = 'createdAt',
      sortOrder = 'desc',
      page = 1,
      limit = 20
    } = req.body;

    const filter = {};

    // Category filter (can be array)
    if (categories && categories.length > 0) {
      filter.category = { $in: categories };
    }

    // Brand filter (can be array)
    if (brands && brands.length > 0) {
      filter.brand = { $in: brands };
    }

    // Material filter (can be array or single)
    if (materials && materials.length > 0) {
      filter.material = { $regex: materials.join('|'), $options: 'i' };
    }

    // Tags filter
    if (tags && tags.length > 0) {
      filter.tags = { $in: tags.map(t => t.toLowerCase()) };
    }

    // Price range
    if (minPrice || maxPrice) {
      filter.price = {};
      if (minPrice) filter.price.$gte = Number(minPrice);
      if (maxPrice) filter.price.$lte = Number(maxPrice);
    }

    // Stock status
    if (inStock !== undefined) {
      filter.inStock = inStock;
    }

    // Text search
    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { tags: { $in: [new RegExp(search, 'i')] } }
      ];
    }

    // Sort
    const sortOptions = {};
    sortOptions[sortBy] = sortOrder === 'asc' ? 1 : -1;

    // Pagination
    const skip = (Number(page) - 1) * Number(limit);

    const products = await Product.find(filter)
      .populate('brand', 'name logo')
      .sort(sortOptions)
      .skip(skip)
      .limit(Number(limit));

    const total = await Product.countDocuments(filter);

    res.json({
      success: true,
      data: products,
      pagination: {
        page: Number(page),
        limit: Number(limit),
        total,
        pages: Math.ceil(total / Number(limit))
      },
      filters: filter
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

module.exports = router;


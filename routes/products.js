const express = require('express');
const router = express.Router();
const Product = require('../models/Product');
const mongoose = require('mongoose');

// Get all products with advanced filters
router.get('/', async (req, res) => {
  try {
    const {
      category,
      subcategory,
      brand,
      gender,
      minPrice,
      maxPrice,
      material,
      search,
      inStock,
      onSale,
      sortBy = 'createdAt',
      sortOrder = 'desc',
      page = 1,
      limit = 20
    } = req.query;

    // Build filter object
    const filter = {};

    if (category) filter.category = category;
    if (subcategory) filter.subcategory = subcategory;
    if (gender) filter.gender = gender;
    
    // Fix brand filter - support both ID and brandName
   // Fix brand filter - support both ID and brandName
    if (brand) {
      if (mongoose.Types.ObjectId.isValid(brand)) {
        filter.brand = brand;
      } else {
        // If it's a brand name, use brandName filter
        filter.brandName = brand;
      }
    }
    
    if (material) {
      filter.material = { $regex: material, $options: 'i' };
    }
    if (inStock !== undefined) filter.inStock = inStock === 'true';
    if (onSale === 'true') filter.isOnSale = true;

    // Price range filter
    if (minPrice || maxPrice) {
      filter.price = {};
      if (minPrice) filter.price.$gte = Number(minPrice);
      if (maxPrice) filter.price.$lte = Number(maxPrice);
    }

    // Advanced search - handle queries like "leather jackets under 5000"
    if (search) {
      let searchQuery = search;
      const searchLower = search.toLowerCase();
      
      // Extract price constraint from search
      const priceMatch = searchLower.match(/(?:under|below|less than|max|upto)\s*(\d+)(?:k|000)?/);
      if (priceMatch) {
        const maxPriceFromSearch = priceMatch[1].includes('k') 
          ? parseInt(priceMatch[1].replace('k', '')) * 1000 
          : parseInt(priceMatch[1]) * (priceMatch[0].includes('k') ? 1000 : 1);
        
        filter.price = filter.price || {};
        filter.price.$lte = maxPriceFromSearch;
        
        searchQuery = searchQuery.replace(/(?:under|below|less than|max|upto)\s*\d+(?:k|000)?/gi, '').trim();
      }

      // Extract material from search
      const materialKeywords = ['leather', 'cotton', 'denim', 'wool', 'silk', 'polyester', 'linen'];
      const foundMaterial = materialKeywords.find(keyword => searchLower.includes(keyword));
      if (foundMaterial) {
        filter.material = { $regex: foundMaterial, $options: 'i' };
        searchQuery = searchQuery.replace(new RegExp(foundMaterial, 'gi'), '').trim();
      }

      // Extract category from search
      const categoryKeywords = ['jacket', 'shirt', 'trouser', 'jean', 'dress', 'shoe', 'sneaker', 'boot', 'hoodie', 'sweatshirt'];
      const foundCategory = categoryKeywords.find(keyword => searchLower.includes(keyword));
      if (foundCategory) {
        const categoryMap = {
          'jacket': 'Jackets',
          'hoodie': 'Hoodies',
          'sweatshirt': 'Sweatshirts',
          'shirt': 'Shirts',
          'trouser': 'Trousers',
          'jean': 'Jeans',
          'dress': 'Dresses',
          'shoe': 'Shoes',
          'sneaker': 'Sneakers',
          'boot': 'Boots'
        };
        filter.category = categoryMap[foundCategory] || filter.category;
        searchQuery = searchQuery.replace(new RegExp(foundCategory, 'gi'), '').trim();
      }

      // Text search on remaining query
      if (searchQuery.trim()) {
        filter.$or = [
          { name: { $regex: searchQuery, $options: 'i' } },
          { description: { $regex: searchQuery, $options: 'i' } },
          { tags: { $in: [new RegExp(searchQuery, 'i')] } }
        ];
      }
    }

    // Sort options
    const sortOptions = {};
    if (sortBy === 'price') {
      sortOptions.price = sortOrder === 'asc' ? 1 : -1;
    } else if (sortBy === 'discount' || sortBy === 'discount.percentage') {
      sortOptions['discount.percentage'] = sortOrder === 'asc' ? 1 : -1;
    } else if (sortBy === 'rating' || sortBy === 'rating.average') {
      sortOptions['rating.average'] = sortOrder === 'asc' ? 1 : -1;
    } else {
      sortOptions[sortBy] = sortOrder === 'asc' ? 1 : -1;
    }

    // Pagination
    const skip = (Number(page) - 1) * Number(limit);

    const products = await Product.find(filter)
      .populate('brand', 'name logo website')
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
      filters: {
        category,
        gender,
        material,
        priceRange: { min: minPrice, max: maxPrice },
        onSale
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Get sale items
router.get('/sale', async (req, res) => {
  try {
    const {
      category,
      minDiscount,
      maxPrice,
      sortBy = 'discount.percentage',
      sortOrder = 'desc',
      page = 1,
      limit = 20
    } = req.query;

    const filter = {
      isOnSale: true,
      inStock: true
    };

    if (category) filter.category = category;
    if (maxPrice) filter.price = { $lte: Number(maxPrice) };
    if (minDiscount) filter['discount.percentage'] = { $gte: Number(minDiscount) };

    const sortOptions = {};
    sortOptions[sortBy] = sortOrder === 'asc' ? 1 : -1;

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
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Get single product
router.get('/:id', async (req, res) => {
  try {
    const product = await Product.findById(req.params.id)
      .populate('brand', 'name logo website');
    
    if (!product) {
      return res.status(404).json({ success: false, error: 'Product not found' });
    }

    // Increment views
    await Product.findByIdAndUpdate(req.params.id, { $inc: { 'views': 1 } });

    res.json({ success: true, data: product });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Track product click
router.post('/:id/click', async (req, res) => {
  try {
    const product = await Product.findByIdAndUpdate(
      req.params.id,
      { $inc: { 'clicks': 1 } }
    );
    
    if (!product) {
      return res.status(404).json({ success: false, error: 'Product not found' });
    }

    res.json({ success: true, affiliateLink: product.affiliateLink });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Create product
router.post('/', async (req, res) => {
  try {
    const product = new Product({
      ...req.body,
      source: 'MANUAL'
    });
    await product.save();
    res.status(201).json({ success: true, data: product });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
});

// Update product
router.put('/:id', async (req, res) => {
  try {
    const product = await Product.findByIdAndUpdate(
      req.params.id,
      { ...req.body, lastUpdated: Date.now() },
      { new: true, runValidators: true }
    );
    
    if (!product) {
      return res.status(404).json({ success: false, error: 'Product not found' });
    }

    res.json({ success: true, data: product });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
});

// Delete product
router.delete('/:id', async (req, res) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);
    
    if (!product) {
      return res.status(404).json({ success: false, error: 'Product not found' });
    }

    res.json({ success: true, message: 'Product deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Get filter options
router.get('/filters/options', async (req, res) => {
  try {
    const categories = await Product.distinct('category');
    const subcategories = await Product.distinct('subcategory');
    const brands = await Product.distinct('brandName');
    const materials = await Product.distinct('material');
    
    const priceRange = await Product.aggregate([
      {
        $group: {
          _id: null,
          minPrice: { $min: '$price' },
          maxPrice: { $max: '$price' }
        }
      }
    ]);

    const discountRange = await Product.aggregate([
      { $match: { isOnSale: true } },
      {
        $group: {
          _id: null,
          minDiscount: { $min: '$discount.percentage' },
          maxDiscount: { $max: '$discount.percentage' }
        }
      }
    ]);

    res.json({
      success: true,
      data: {
        categories: categories.filter(c => c),
        subcategories: subcategories.filter(s => s),
        brands: brands.filter(b => b),
        materials: materials.filter(m => m),
        priceRange: priceRange[0] || { minPrice: 0, maxPrice: 0 },
        discountRange: discountRange[0] || { minDiscount: 0, maxDiscount: 0 }
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

module.exports = router;
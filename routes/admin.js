const express = require('express');
const router = express.Router();
const Product = require('../models/Product');
const Brand = require('../models/Brand');
const { syncAllBrands } = require('../services/productSync');

// Get dashboard stats
router.get('/dashboard', async (req, res) => {
  try {
    const totalProducts = await Product.countDocuments();
    const totalBrands = await Brand.countDocuments({ isActive: true });
    const saleProducts = await Product.countDocuments({ isOnSale: true });
    const outOfStock = await Product.countDocuments({ inStock: false });

    const totalViews = await Product.aggregate([
      { $group: { _id: null, total: { $sum: '$views' } } }
    ]);

    const totalClicks = await Product.aggregate([
      { $group: { _id: null, total: { $sum: '$clicks' } } }
    ]);

    const revenueEstimate = await Product.aggregate([
      { $match: { isOnSale: true } },
      { $group: { _id: null, total: { $sum: '$commission' } } }
    ]);

    const topProducts = await Product.find()
      .sort({ views: -1 })
      .limit(10)
      .select('name brandName views clicks price')
      .populate('brand', 'name');

    res.json({
      success: true,
      data: {
        stats: {
          totalProducts,
          totalBrands,
          saleProducts,
          outOfStock,
          totalViews: totalViews[0]?.total || 0,
          totalClicks: totalClicks[0]?.total || 0,
          estimatedRevenue: revenueEstimate[0]?.total || 0
        },
        topProducts
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Sync all brands
router.post('/sync', async (req, res) => {
  try {
    const results = await syncAllBrands();
    res.json({ success: true, results });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Sync specific brand
router.post('/sync/:brandId', async (req, res) => {
  try {
    const brand = await Brand.findById(req.params.brandId);
    if (!brand) {
      return res.status(404).json({ success: false, error: 'Brand not found' });
    }

    const { syncFromAPI, scrapeFromWebsite } = require('../services/productSync');
    let result;

    if (brand.integrationType === 'API') {
      result = await syncFromAPI(brand);
    } else if (brand.integrationType === 'SCRAPED') {
      result = await scrapeFromWebsite(brand);
    } else {
      result = { success: false, error: 'Manual sync not supported for this brand type' };
    }

    res.json({ success: true, ...result });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Delete all products for a brand
router.delete('/brand/:brandId/products', async (req, res) => {
  try {
    const brand = await Brand.findById(req.params.brandId);
    if (!brand) {
      return res.status(404).json({ success: false, error: 'Brand not found' });
    }

    const result = await Product.deleteMany({ brand: req.params.brandId });
    
    res.json({
      success: true,
      message: `Deleted ${result.deletedCount} products for ${brand.name}`,
      deletedCount: result.deletedCount
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Delete a single product
router.delete('/product/:productId', async (req, res) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.productId);
    
    if (!product) {
      return res.status(404).json({ success: false, error: 'Product not found' });
    }

    res.json({
      success: true,
      message: 'Product deleted successfully',
      deletedProduct: product.name
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Delete a brand and all its products
router.delete('/brand/:brandId', async (req, res) => {
  try {
    const brand = await Brand.findById(req.params.brandId);
    if (!brand) {
      return res.status(404).json({ success: false, error: 'Brand not found' });
    }

    // Delete all products first
    const productsResult = await Product.deleteMany({ brand: req.params.brandId });
    
    // Delete the brand
    await Brand.findByIdAndDelete(req.params.brandId);

    res.json({
      success: true,
      message: `Brand ${brand.name} and ${productsResult.deletedCount} products deleted successfully`,
      deletedProducts: productsResult.deletedCount
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Delete all products (CAREFUL!)
router.delete('/products/all', async (req, res) => {
  try {
    const { confirm } = req.query;
    
    if (confirm !== 'true') {
      return res.status(400).json({
        success: false,
        error: 'This will delete ALL products. Add ?confirm=true to confirm.'
      });
    }

    const result = await Product.deleteMany({});
    
    res.json({
      success: true,
      message: `Deleted all ${result.deletedCount} products`,
      deletedCount: result.deletedCount
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Delete ALL data (brands and products) - RESET EVERYTHING
router.delete('/reset/all', async (req, res) => {
  try {
    const { confirm } = req.query;
    
    if (confirm !== 'true') {
      return res.status(400).json({
        success: false,
        error: 'This will delete EVERYTHING (all brands and products). Add ?confirm=true to confirm.'
      });
    }

    // Delete all products first
    const productsResult = await Product.deleteMany({});
    
    // Delete all brands
    const brandsResult = await Brand.deleteMany({});
    
    res.json({
      success: true,
      message: 'All data deleted successfully',
      deletedCount: {
        products: productsResult.deletedCount,
        brands: brandsResult.deletedCount
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

module.exports = router;
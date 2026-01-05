const mongoose = require('mongoose');
require('dotenv').config();

const Brand = require('../models/Brand');
const Product = require('../models/Product');

// Connect to database
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/virtual-mall', {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(() => {
  console.log('✅ Connected to MongoDB');
  addSampleData();
})
.catch(err => {
  console.error('❌ MongoDB connection error:', err);
  process.exit(1);
});

async function addSampleData() {
  try {
    // Clear existing data (optional - comment out if you want to keep existing)
    // await Brand.deleteMany({});
    // await Product.deleteMany({});
    
    // Add Brands
    console.log('📝 Adding brands...');
    
    const brandsData = [
      {
        name: 'Khaadi',
        slug: 'khaadi',
        website: 'https://www.khaadi.com',
        description: 'Leading Pakistani fashion brand',
        integrationType: 'MANUAL',
        isActive: true,
        syncFrequency: 'MANUAL'
      },
      {
        name: 'Outfitters',
        slug: 'outfitters',
        website: 'https://www.outfitters.com.pk',
        description: 'Premium Pakistani fashion brand',
        integrationType: 'MANUAL',
        isActive: true,
        syncFrequency: 'MANUAL'
      },
      {
        name: 'Alkaram Studio',
        slug: 'alkaram-studio',
        website: 'https://www.alkaramstudio.com',
        description: 'Trendy Pakistani apparel brand',
        integrationType: 'MANUAL',
        isActive: true,
        syncFrequency: 'MANUAL'
      }
    ];

    const brands = [];
    for (const brandData of brandsData) {
      const brand = await Brand.findOneAndUpdate(
        { slug: brandData.slug },
        brandData,
        { upsert: true, new: true }
      );
      brands.push(brand);
      console.log(`✅ Added brand: ${brand.name}`);
    }

    // Add Products
    console.log('\n📦 Adding products...');
    
    const productsData = [
      {
        name: 'Genuine Leather Biker Jacket',
        brandName: 'Khaadi',
        category: 'Leather Jackets',
        subcategory: 'Biker Jackets',
        price: 4500,
        originalPrice: 6000,
        description: 'Premium genuine leather biker jacket with quilted details.',
        images: [{ url: 'https://via.placeholder.com/500x500?text=Leather+Jacket', alt: 'Leather Jacket', isPrimary: true }],
        sizes: [{ size: 'M', inStock: true }, { size: 'L', inStock: true }, { size: 'XL', inStock: true }],
        colors: [{ name: 'Black', hex: '#000000' }],
        material: 'Genuine Leather',
        inStock: true,
        stockQuantity: 15,
        productUrl: 'https://www.khaadi.com/products/leather-jacket-001',
        tags: ['leather', 'jacket', 'winter', 'biker', 'men']
      },
      {
        name: 'PU Leather Bomber Jacket',
        brandName: 'Khaadi',
        category: 'Leather Jackets',
        subcategory: 'Bomber Jackets',
        price: 3800,
        originalPrice: 5500,
        description: 'Stylish PU leather bomber jacket with ribbed cuffs.',
        images: [{ url: 'https://via.placeholder.com/500x500?text=Bomber+Jacket', alt: 'Bomber Jacket', isPrimary: true }],
        sizes: [{ size: 'M', inStock: true }, { size: 'L', inStock: true }, { size: 'XL', inStock: true }],
        colors: [{ name: 'Black', hex: '#000000' }],
        material: 'PU Leather',
        inStock: true,
        stockQuantity: 20,
        productUrl: 'https://www.khaadi.com/products/bomber-jacket-001',
        tags: ['leather', 'jacket', 'bomber', 'winter', 'men', 'sale']
      },
      {
        name: 'Classic Fit Cotton Shirt',
        brandName: 'Outfitters',
        category: 'Shirts',
        subcategory: 'Formal Shirts',
        price: 2500,
        originalPrice: 3500,
        description: 'Premium cotton formal shirt, perfect for office wear.',
        images: [{ url: 'https://via.placeholder.com/500x500?text=Cotton+Shirt', alt: 'Cotton Shirt', isPrimary: true }],
        sizes: [{ size: 'S', inStock: true }, { size: 'M', inStock: true }, { size: 'L', inStock: true }, { size: 'XL', inStock: true }],
        colors: [{ name: 'White', hex: '#FFFFFF' }, { name: 'Blue', hex: '#0000FF' }],
        material: '100% Cotton',
        inStock: true,
        stockQuantity: 50,
        productUrl: 'https://www.outfitters.com.pk/products/cotton-shirt-001',
        tags: ['shirt', 'cotton', 'formal', 'office', 'men']
      },
      {
        name: 'Slim Fit Denim Jeans',
        brandName: 'Alkaram Studio',
        category: 'Jeans',
        subcategory: 'Slim Fit',
        price: 3500,
        originalPrice: 5000,
        description: 'Comfortable slim fit denim jeans with stretch fabric.',
        images: [{ url: 'https://via.placeholder.com/500x500?text=Denim+Jeans', alt: 'Denim Jeans', isPrimary: true }],
        sizes: [{ size: '30', inStock: true }, { size: '32', inStock: true }, { size: '34', inStock: true }],
        colors: [{ name: 'Blue', hex: '#0066CC' }],
        material: '98% Cotton, 2% Elastane',
        inStock: true,
        stockQuantity: 30,
        productUrl: 'https://www.alkaramstudio.com/products/jeans-001',
        tags: ['jeans', 'denim', 'slim fit', 'casual', 'men']
      },
      {
        name: 'Winter Wool Coat',
        brandName: 'Outfitters',
        category: 'Jackets',
        price: 5500,
        originalPrice: 7500,
        description: 'Warm wool coat perfect for winters in Pakistan.',
        images: [{ url: 'https://via.placeholder.com/500x500?text=Wool+Coat', alt: 'Wool Coat', isPrimary: true }],
        sizes: [{ size: 'L', inStock: true }, { size: 'XL', inStock: true }],
        colors: [{ name: 'Navy', hex: '#000080' }, { name: 'Black', hex: '#000000' }],
        material: 'Wool Blend',
        inStock: true,
        stockQuantity: 12,
        productUrl: 'https://www.outfitters.com.pk/products/wool-coat-001',
        tags: ['coat', 'wool', 'winter', 'warm', 'men']
      }
    ];

    for (const productData of productsData) {
      // Find the brand by name
      const brand = brands.find(b => b.name === productData.brandName);
      if (!brand) {
        console.log(`⚠️  Brand not found: ${productData.brandName}`);
        continue;
      }

      const product = await Product.findOneAndUpdate(
        { productUrl: productData.productUrl },
        {
          ...productData,
          brand: brand._id
        },
        { upsert: true, new: true }
      );
      console.log(`✅ Added product: ${product.name}`);
    }

    console.log('\n✅ Sample data added successfully!');
    console.log(`\n🌐 Visit: http://localhost:5000`);
    process.exit(0);
  } catch (error) {
    console.error('❌ Error adding sample data:', error);
    process.exit(1);
  }
}
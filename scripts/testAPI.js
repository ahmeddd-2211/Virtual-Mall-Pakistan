const mongoose = require('mongoose');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../.env') });

const Product = require('../models/Product');
const Brand = require('../models/Brand');

mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/virtual-mall', {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(async () => {
  console.log('✅ Connected to MongoDB\n');
  
  // Check brands
  const brandCount = await Brand.countDocuments();
  console.log(`📊 Total brands: ${brandCount}`);
  
  if (brandCount > 0) {
    const brands = await Brand.find().select('name slug integrationType isActive');
    console.log('\n🏷️  Brands in database:');
    brands.forEach((b, i) => {
      console.log(`${i + 1}. ${b.name} (${b.slug}) - Type: ${b.integrationType} - Active: ${b.isActive}`);
    });
  }
  
  // Check products
  const productCount = await Product.countDocuments();
  console.log(`\n📊 Total products: ${productCount}`);
  
  if (productCount > 0) {
    const products = await Product.find().limit(5).select('name brandName price category');
    console.log('\n📦 Sample products:');
    products.forEach((p, i) => {
      console.log(`${i + 1}. ${p.name} - ${p.brandName} - PKR ${p.price}`);
    });
  } else {
    console.log('\n⚠️  No products found!');
    console.log('\n💡 To add products:');
    console.log('   1. Add a brand via POST /api/brands');
    console.log('   2. Sync products via POST /api/admin/sync/:brandId');
    console.log('   3. Or add manually via POST /api/products');
  }
  
  process.exit(0);
})
.catch(err => {
  console.error('❌ Error:', err);
  process.exit(1);
});


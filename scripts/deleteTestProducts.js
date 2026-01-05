const mongoose = require('mongoose');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../.env') });

const Product = require('../models/Product');

mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/virtual-mall', {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(async () => {
  console.log('✅ Connected to MongoDB\n');
  
  try {
    // Delete all test/manual products (source is MANUAL or not SCRAPED)
    const result = await Product.deleteMany({
      $or: [
        { source: { $ne: 'SCRAPED' } },
        { source: { $exists: false } },
        { source: 'MANUAL' }
      ]
    });
    
    console.log(`✅ Deleted ${result.deletedCount} test/manual products`);
    
    // Count remaining products
    const remainingCount = await Product.countDocuments();
    const scrapedCount = await Product.countDocuments({ source: 'SCRAPED' });
    
    console.log(`\n📊 Remaining products:`);
    console.log(`   - Total: ${remainingCount}`);
    console.log(`   - Scraped: ${scrapedCount}`);
    console.log(`   - Manual/Test: ${remainingCount - scrapedCount}`);
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error);
    process.exit(1);
  }
})
.catch(err => {
  console.error('❌ MongoDB connection error:', err);
  process.exit(1);
});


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
  
  try {
    // Check brands
    const brands = await Brand.find();
    console.log(`📊 Total brands: ${brands.length}\n`);
    
    for (const brand of brands) {
      console.log(`🏷️  Brand: ${brand.name}`);
      console.log(`   ID: ${brand._id}`);
      console.log(`   Website: ${brand.website}`);
      console.log(`   Integration Type: ${brand.integrationType}`);
      console.log(`   Active: ${brand.isActive}`);
      console.log(`   Last Sync: ${brand.lastSync ? new Date(brand.lastSync).toLocaleString() : 'Never'}\n`);
      
      // Count products for this brand
      const productCount = await Product.countDocuments({ brand: brand._id });
      const scrapedCount = await Product.countDocuments({ brand: brand._id, source: 'SCRAPED' });
      const manualCount = await Product.countDocuments({ brand: brand._id, source: { $ne: 'SCRAPED' } });
      
      console.log(`   Products: ${productCount} total`);
      console.log(`   - Scraped: ${scrapedCount}`);
      console.log(`   - Manual/Test: ${manualCount}\n`);
      
      if (productCount > 0) {
        const sampleProducts = await Product.find({ brand: brand._id })
          .limit(5)
          .select('name price source createdAt');
        console.log(`   Sample products:`);
        sampleProducts.forEach((p, i) => {
          console.log(`   ${i + 1}. ${p.name} - PKR ${p.price} [${p.source || 'N/A'}] - ${new Date(p.createdAt).toLocaleDateString()}`);
        });
        console.log('');
      }
    }
    
    // Overall stats
    const totalProducts = await Product.countDocuments();
    const totalScraped = await Product.countDocuments({ source: 'SCRAPED' });
    
    console.log('='.repeat(60));
    console.log(`📊 OVERALL STATISTICS:`);
    console.log(`   Total Products: ${totalProducts}`);
    console.log(`   Scraped Products: ${totalScraped}`);
    console.log(`   Test/Manual Products: ${totalProducts - totalScraped}`);
    console.log('='.repeat(60));
    
    if (totalScraped === 0 && brands.find(b => b.integrationType === 'SCRAPED' && b.isActive)) {
      console.log('\n⚠️  WARNING: No scraped products found!');
      console.log('💡 To scrape products, run:');
      console.log('   node scripts\\scrapeOutfitters.js');
      console.log('   OR');
      console.log(`   POST http://localhost:5000/api/admin/sync/${brands[0]._id}`);
    }
    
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


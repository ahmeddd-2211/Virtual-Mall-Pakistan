const mongoose = require('mongoose');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../.env') });

const Brand = require('../models/Brand');
const { scrapeFromWebsite } = require('../services/productSync');

mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/virtual-mall', {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(async () => {
  console.log('✅ Connected to MongoDB\n');
  
  try {
    // Find Outfitters brand
    let brand = await Brand.findOne({ slug: 'outfitters' });
    
    if (!brand) {
      console.log('❌ Outfitters brand not found!');
      console.log('💡 Please run: node scripts\\addOutfitters.js first\n');
      process.exit(1);
    }
    
    console.log(`🏷️  Found brand: ${brand.name}`);
    console.log(`🌐 Website: ${brand.website}`);
    console.log(`📋 Integration Type: ${brand.integrationType}\n`);
    console.log('🚀 Starting scraping process...\n');
    console.log('⏳ This may take several minutes depending on the number of products...\n');
    
    // Start scraping
    const result = await scrapeFromWebsite(brand);
    
    console.log('\n' + '='.repeat(50));
    if (result.success) {
      console.log('✅ SCRAPING COMPLETED SUCCESSFULLY!');
      console.log(`📦 Total products found: ${result.count || 0}`);
      console.log(`✅ Successfully saved: ${result.successCount || 0}`);
      console.log(`⚠️  Errors: ${result.errorCount || 0}`);
      console.log('\n🌐 Visit http://localhost:5000 to see your products!');
      console.log('💡 Refresh your browser if products were already loaded.');
    } else {
      console.log('❌ SCRAPING FAILED!');
      console.log(`Error: ${result.error || 'Unknown error'}`);
    }
    console.log('='.repeat(50));
    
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


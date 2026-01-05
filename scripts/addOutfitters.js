const mongoose = require('mongoose');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../.env') });

const Brand = require('../models/Brand');

mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/virtual-mall', {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(async () => {
  console.log('✅ Connected to MongoDB');
  
  try {
    // Create or update Outfitters brand
    const brand = await Brand.findOneAndUpdate(
      { slug: 'outfitters' },
      {
        name: 'Outfitters',
        slug: 'outfitters',
        website: 'https://www.outfitters.com.pk', // Update with actual Outfitters URL
        description: 'Premium Pakistani fashion brand - automatically scraped',
        integrationType: 'SCRAPED',
        isActive: true,
        syncFrequency: 'MANUAL'
      },
      { upsert: true, new: true }
    );
    
    console.log(`✅ Outfitters brand added/updated: ${brand._id}`);
    console.log(`\n📋 Next steps:`);
    console.log(`1. Sync products: POST http://localhost:5000/api/admin/sync/${brand._id}`);
    console.log(`2. Or visit: http://localhost:5000/api/admin/dashboard`);
    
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
const mongoose = require('mongoose');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../.env') });

const Product = require('../models/Product');

mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/virtual-mall', {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(async () => {
  console.log('✅ Connected to MongoDB');
  
  const count = await Product.countDocuments();
  console.log(`\n📊 Total products in database: ${count}`);
  
  if (count > 0) {
    const products = await Product.find().limit(5).select('name brandName price images category gender');
    console.log('\n📦 Sample products:');
    products.forEach((p, i) => {
      console.log(`${i + 1}. ${p.name} - ${p.brandName} - PKR ${p.price}`);
      console.log(`   Category: ${p.category}, Gender: ${p.gender}`);
      console.log(`   Images: ${p.images?.length || 0} image(s)`);
      if (p.images && p.images.length > 0) {
        console.log(`   First image URL: ${p.images[0]?.url || 'N/A'}`);
      }
    });
  } else {
    console.log('\n⚠️ No products found in database!');
  }
  
  process.exit(0);
})
.catch(err => {
  console.error('❌ Error:', err);
  process.exit(1);
});


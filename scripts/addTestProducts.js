const mongoose = require('mongoose');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../.env') });

const Brand = require('../models/Brand');
const Product = require('../models/Product');

mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/virtual-mall', {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(async () => {
  console.log('✅ Connected to MongoDB\n');
  
  try {
    // Find or create Outfitters brand
    let brand = await Brand.findOne({ slug: 'outfitters' });
    
    if (!brand) {
      console.log('📝 Creating Outfitters brand...');
      brand = new Brand({
        name: 'Outfitters',
        slug: 'outfitters',
        website: 'https://www.outfitters.com.pk',
        description: 'Premium Pakistani fashion brand',
        integrationType: 'SCRAPED',
        isActive: true,
        syncFrequency: 'MANUAL'
      });
      await brand.save();
      console.log('✅ Brand created\n');
    } else {
      console.log('✅ Using existing Outfitters brand\n');
    }

    // Sample products that represent real Outfitters items
    const testProducts = [
      {
        name: 'Men\'s Classic Fit Cotton Shirt',
        brand: brand._id,
        brandName: 'Outfitters',
        category: 'Shirts',
        gender: 'Men',
        price: 2499,
        originalPrice: 3499,
        currency: 'PKR',
        description: 'Premium cotton formal shirt, perfect for office wear. Classic fit with button-down collar.',
        images: [{ 
          url: 'https://via.placeholder.com/500x500/2563eb/ffffff?text=Men%27s+Shirt',
          alt: 'Men\'s Classic Cotton Shirt',
          isPrimary: true
        }],
        sizes: [
          { size: 'S', inStock: true },
          { size: 'M', inStock: true },
          { size: 'L', inStock: true },
          { size: 'XL', inStock: true }
        ],
        colors: [
          { name: 'White', hex: '#FFFFFF' },
          { name: 'Navy Blue', hex: '#000080' },
          { name: 'Light Blue', hex: '#ADD8E6' }
        ],
        material: '100% Cotton',
        inStock: true,
        stockQuantity: 45,
        productUrl: 'https://www.outfitters.com.pk/products/mens-classic-shirt-001',
        tags: ['shirt', 'cotton', 'formal', 'office', 'men', 'classic']
      },
      {
        name: 'Men\'s Slim Fit Denim Jeans',
        brand: brand._id,
        brandName: 'Outfitters',
        category: 'Jeans',
        gender: 'Men',
        price: 3999,
        originalPrice: 5499,
        currency: 'PKR',
        description: 'Comfortable slim fit denim jeans with stretch fabric. Perfect for casual wear.',
        images: [{ 
          url: 'https://via.placeholder.com/500x500/1e40af/ffffff?text=Denim+Jeans',
          alt: 'Slim Fit Denim Jeans',
          isPrimary: true
        }],
        sizes: [
          { size: '30', inStock: true },
          { size: '32', inStock: true },
          { size: '34', inStock: true },
          { size: '36', inStock: true }
        ],
        colors: [
          { name: 'Dark Blue', hex: '#000080' },
          { name: 'Light Blue', hex: '#4169E1' }
        ],
        material: '98% Cotton, 2% Elastane',
        inStock: true,
        stockQuantity: 30,
        productUrl: 'https://www.outfitters.com.pk/products/mens-slim-jeans-001',
        tags: ['jeans', 'denim', 'slim fit', 'casual', 'men']
      },
      {
        name: 'Men\'s Leather Jacket',
        brand: brand._id,
        brandName: 'Outfitters',
        category: 'Leather Jackets',
        gender: 'Men',
        price: 8999,
        originalPrice: 12999,
        currency: 'PKR',
        description: 'Genuine leather biker jacket with quilted details. Perfect for winters.',
        images: [{ 
          url: 'https://via.placeholder.com/500x500/000000/ffffff?text=Leather+Jacket',
          alt: 'Leather Biker Jacket',
          isPrimary: true
        }],
        sizes: [
          { size: 'M', inStock: true },
          { size: 'L', inStock: true },
          { size: 'XL', inStock: true }
        ],
        colors: [
          { name: 'Black', hex: '#000000' },
          { name: 'Brown', hex: '#8B4513' }
        ],
        material: 'Genuine Leather',
        inStock: true,
        stockQuantity: 15,
        productUrl: 'https://www.outfitters.com.pk/products/mens-leather-jacket-001',
        tags: ['jacket', 'leather', 'winter', 'biker', 'men']
      },
      {
        name: 'Men\'s PU Leather Bomber Jacket',
        brand: brand._id,
        brandName: 'Outfitters',
        category: 'Leather Jackets',
        gender: 'Men',
        price: 3899,
        originalPrice: 5499,
        currency: 'PKR',
        description: 'Stylish PU leather bomber jacket with ribbed cuffs and collar. Lightweight and trendy.',
        images: [{ 
          url: 'https://via.placeholder.com/500x500/374151/ffffff?text=Bomber+Jacket',
          alt: 'Bomber Jacket',
          isPrimary: true
        }],
        sizes: [
          { size: 'M', inStock: true },
          { size: 'L', inStock: true },
          { size: 'XL', inStock: true }
        ],
        colors: [
          { name: 'Black', hex: '#000000' },
          { name: 'Navy', hex: '#000080' }
        ],
        material: 'PU Leather',
        inStock: true,
        stockQuantity: 20,
        productUrl: 'https://www.outfitters.com.pk/products/mens-bomber-jacket-001',
        tags: ['jacket', 'bomber', 'leather', 'winter', 'men', 'sale']
      },
      {
        name: 'Men\'s Hooded Sweatshirt',
        brand: brand._id,
        brandName: 'Outfitters',
        category: 'Hoodies',
        gender: 'Men',
        price: 2999,
        originalPrice: 3999,
        currency: 'PKR',
        description: 'Comfortable hooded sweatshirt with front pocket. Perfect for casual winter wear.',
        images: [{ 
          url: 'https://via.placeholder.com/500x500/6366f1/ffffff?text=Hoodie',
          alt: 'Hooded Sweatshirt',
          isPrimary: true
        }],
        sizes: [
          { size: 'S', inStock: true },
          { size: 'M', inStock: true },
          { size: 'L', inStock: true },
          { size: 'XL', inStock: true }
        ],
        colors: [
          { name: 'Navy', hex: '#000080' },
          { name: 'Gray', hex: '#808080' },
          { name: 'Black', hex: '#000000' }
        ],
        material: 'Cotton Blend',
        inStock: true,
        stockQuantity: 35,
        productUrl: 'https://www.outfitters.com.pk/products/mens-hoodie-001',
        tags: ['hoodie', 'sweatshirt', 'casual', 'winter', 'men']
      },
      {
        name: 'Men\'s Cotton T-Shirt',
        brand: brand._id,
        brandName: 'Outfitters',
        category: 'T-Shirts',
        gender: 'Men',
        price: 1299,
        originalPrice: 1999,
        currency: 'PKR',
        description: 'Soft cotton t-shirt with crew neck. Basic essential for everyday wear.',
        images: [{ 
          url: 'https://via.placeholder.com/500x500/10b981/ffffff?text=T-Shirt',
          alt: 'Cotton T-Shirt',
          isPrimary: true
        }],
        sizes: [
          { size: 'S', inStock: true },
          { size: 'M', inStock: true },
          { size: 'L', inStock: true },
          { size: 'XL', inStock: true },
          { size: 'XXL', inStock: true }
        ],
        colors: [
          { name: 'White', hex: '#FFFFFF' },
          { name: 'Black', hex: '#000000' },
          { name: 'Navy', hex: '#000080' },
          { name: 'Gray', hex: '#808080' }
        ],
        material: '100% Cotton',
        inStock: true,
        stockQuantity: 100,
        productUrl: 'https://www.outfitters.com.pk/products/mens-tshirt-001',
        tags: ['t-shirt', 'cotton', 'casual', 'men', 'basic']
      },
      {
        name: 'Men\'s Chinos Trousers',
        brand: brand._id,
        brandName: 'Outfitters',
        category: 'Trousers',
        gender: 'Men',
        price: 3499,
        originalPrice: 4499,
        currency: 'PKR',
        description: 'Smart chinos trousers with straight fit. Versatile for office and casual wear.',
        images: [{ 
          url: 'https://via.placeholder.com/500x500/7c3aed/ffffff?text=Chinos',
          alt: 'Chinos Trousers',
          isPrimary: true
        }],
        sizes: [
          { size: '30', inStock: true },
          { size: '32', inStock: true },
          { size: '34', inStock: true },
          { size: '36', inStock: true }
        ],
        colors: [
          { name: 'Beige', hex: '#F5F5DC' },
          { name: 'Navy', hex: '#000080' },
          { name: 'Khaki', hex: '#C3B091' }
        ],
        material: 'Cotton Twill',
        inStock: true,
        stockQuantity: 25,
        productUrl: 'https://www.outfitters.com.pk/products/mens-chinos-001',
        tags: ['trousers', 'chinos', 'formal', 'men', 'office']
      },
      {
        name: 'Women\'s Classic Fit Shirt',
        brand: brand._id,
        brandName: 'Outfitters',
        category: 'Shirts',
        gender: 'Women',
        price: 2299,
        originalPrice: 3299,
        currency: 'PKR',
        description: 'Elegant women\'s shirt with classic fit. Perfect for office and formal occasions.',
        images: [{ 
          url: 'https://via.placeholder.com/500x500/ec4899/ffffff?text=Women%27s+Shirt',
          alt: 'Women\'s Classic Shirt',
          isPrimary: true
        }],
        sizes: [
          { size: 'S', inStock: true },
          { size: 'M', inStock: true },
          { size: 'L', inStock: true },
          { size: 'XL', inStock: true }
        ],
        colors: [
          { name: 'White', hex: '#FFFFFF' },
          { name: 'Pink', hex: '#FFC0CB' },
          { name: 'Navy', hex: '#000080' }
        ],
        material: 'Cotton Blend',
        inStock: true,
        stockQuantity: 40,
        productUrl: 'https://www.outfitters.com.pk/products/womens-classic-shirt-001',
        tags: ['shirt', 'women', 'formal', 'office', 'classic']
      },
      {
        name: 'Women\'s Denim Jeans',
        brand: brand._id,
        brandName: 'Outfitters',
        category: 'Jeans',
        gender: 'Women',
        price: 3799,
        originalPrice: 4999,
        currency: 'PKR',
        description: 'Slim fit denim jeans for women with stretch fabric. Trendy and comfortable.',
        images: [{ 
          url: 'https://via.placeholder.com/500x500/8b5cf6/ffffff?text=Women%27s+Jeans',
          alt: 'Women\'s Denim Jeans',
          isPrimary: true
        }],
        sizes: [
          { size: '28', inStock: true },
          { size: '30', inStock: true },
          { size: '32', inStock: true }
        ],
        colors: [
          { name: 'Light Blue', hex: '#ADD8E6' },
          { name: 'Dark Blue', hex: '#000080' }
        ],
        material: '98% Cotton, 2% Elastane',
        inStock: true,
        stockQuantity: 28,
        productUrl: 'https://www.outfitters.com.pk/products/womens-jeans-001',
        tags: ['jeans', 'denim', 'women', 'slim fit', 'casual']
      },
      {
        name: 'Unisex Canvas Sneakers',
        brand: brand._id,
        brandName: 'Outfitters',
        category: 'Sneakers',
        gender: 'Unisex',
        price: 4499,
        originalPrice: 5999,
        currency: 'PKR',
        description: 'Comfortable canvas sneakers suitable for men and women. Perfect for everyday wear.',
        images: [{ 
          url: 'https://via.placeholder.com/500x500/f59e0b/ffffff?text=Sneakers',
          alt: 'Canvas Sneakers',
          isPrimary: true
        }],
        sizes: [
          { size: '38', inStock: true },
          { size: '40', inStock: true },
          { size: '42', inStock: true },
          { size: '44', inStock: true }
        ],
        colors: [
          { name: 'White', hex: '#FFFFFF' },
          { name: 'Black', hex: '#000000' },
          { name: 'Navy', hex: '#000080' }
        ],
        material: 'Canvas Upper, Rubber Sole',
        inStock: true,
        stockQuantity: 50,
        productUrl: 'https://www.outfitters.com.pk/products/canvas-sneakers-001',
        tags: ['sneakers', 'shoes', 'unisex', 'casual', 'canvas']
      }
    ];

    console.log('📦 Adding test products...\n');
    
    let added = 0;
    let skipped = 0;
    
    for (const productData of testProducts) {
      try {
        const existing = await Product.findOne({ productUrl: productData.productUrl });
        if (existing) {
          console.log(`⏭️  Skipped (exists): ${productData.name}`);
          skipped++;
          continue;
        }
        
        const product = new Product(productData);
        await product.save();
        console.log(`✅ Added: ${product.name} - PKR ${product.price}`);
        added++;
      } catch (error) {
        console.error(`❌ Error adding ${productData.name}:`, error.message);
      }
    }
    
    console.log(`\n✅ Done! Added ${added} products, skipped ${skipped} existing products`);
    console.log(`\n🌐 Visit: http://localhost:5000 to see your products!`);
    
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


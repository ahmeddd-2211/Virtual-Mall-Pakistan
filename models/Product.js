const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true,
    index: true
  },
  brand: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Brand',
    required: true,
    index: true
  },
  brandName: {
    type: String,
    required: true,
    index: true
  },
  gender: {
    type: String,
    enum: ['Men', 'Women', 'Unisex', 'Kids'],
    default: 'Unisex',
    index: true
  },
  category: {
    type: String,
    required: true,
    enum: [
      'Jackets', 'Leather Jackets', 'Hoodies', 'Sweatshirts', 
      'Shirts', 'T-Shirts', 'Polo Shirts',
      'Trousers', 'Jeans', 'Pants', 'Shorts',
      'Shoes', 'Sneakers', 'Boots', 'Sandals',
      'Accessories', 'Watches', 'Bags', 'Belts', 'Sunglasses',
      'Dresses', 'Kurtas', 'Shalwar Kameez', 'Waistcoats',
      'Other'
    ],
    index: true
  },
  subcategory: {
    type: String,
    trim: true,
    index: true
  },
  price: {
    type: Number,
    required: true,
    min: 0,
    index: true
  },
  originalPrice: {
    type: Number,
    min: 0,
    index: true
  },
  discount: {
    percentage: {
      type: Number,
      min: 0,
      max: 100,
      default: 0
    },
    amount: {
      type: Number,
      min: 0,
      default: 0
    }
  },
  isOnSale: {
    type: Boolean,
    default: false,
    index: true
  },
  saleEndDate: {
    type: Date
  },
  currency: {
    type: String,
    default: 'PKR',
    enum: ['PKR', 'USD']
  },
  description: {
    type: String,
    trim: true
  },
  images: [{
    url: String,
    alt: String,
    isPrimary: {
      type: Boolean,
      default: false
    }
  }],
  sizes: [{
    size: {
      type: String,
      enum: ['XS', 'S', 'M', 'L', 'XL', 'XXL', 'XXXL', 'One Size', '28', '30', '32', '34', '36', '38', '40', '42', '44']
    },
    inStock: {
      type: Boolean,
      default: true
    }
  }],
  colors: [{
    name: String,
    hex: String,
    image: String
  }],
  material: {
    type: String,
    trim: true,
    index: true
  },
  inStock: {
    type: Boolean,
    default: true,
    index: true
  },
  stockQuantity: {
    type: Number,
    default: 0,
    min: 0
  },
  productUrl: {
    type: String,
    required: true,
    unique: true
  },
  source: {
    type: String,
    enum: ['API', 'MANUAL', 'SCRAPED'],
    default: 'MANUAL'
  },
  lastUpdated: {
    type: Date,
    default: Date.now
  },
  tags: [{
    type: String,
    lowercase: true,
    trim: true
  }],
  rating: {
    average: {
      type: Number,
      default: 0,
      min: 0,
      max: 5
    },
    count: {
      type: Number,
      default: 0,
      min: 0
    }
  },
  views: {
    type: Number,
    default: 0
  },
  clicks: {
    type: Number,
    default: 0
  },
  affiliateLink: {
    type: String
  },
  commission: {
    type: Number,
    default: 0,
    min: 0,
    max: 100
  }
}, {
  timestamps: true
});

// Auto-categorize product based on name and description
productSchema.pre('save', function(next) {
  // Calculate discount
  if (this.originalPrice && this.price < this.originalPrice) {
    this.isOnSale = true;
    const discountAmount = this.originalPrice - this.price;
    this.discount.amount = discountAmount;
    this.discount.percentage = Math.round((discountAmount / this.originalPrice) * 100);
  }
  
  // Auto-detect gender from name/URL/description
  if (!this.gender || this.gender === 'Unisex') {
    const text = `${this.name} ${this.description || ''} ${this.productUrl || ''}`.toLowerCase();
    if (text.includes(' men') || text.includes(' men\'s') || text.includes('/men/') || text.includes(' male')) {
      this.gender = 'Men';
    } else if (text.includes(' women') || text.includes(' women\'s') || text.includes('/women/') || text.includes(' female') || text.includes(' ladies')) {
      this.gender = 'Women';
    } else if (text.includes(' kid') || text.includes(' child')) {
      this.gender = 'Kids';
    }
  }
  
  // Auto-categorize if category is "Other"
  if (this.category === 'Other' || !this.category) {
    const text = `${this.name} ${this.description || ''}`.toLowerCase();
    
    // Category mapping
    if (text.match(/\b(hoodie|hoody)\b/)) this.category = 'Hoodies';
    else if (text.match(/\b(sweatshirt|sweat)\b/)) this.category = 'Sweatshirts';
    else if (text.match(/\b(jacket|coat|blazer)\b/)) this.category = 'Jackets';
    else if (text.match(/\b(t-shirt|tshirt|tee)\b/)) this.category = 'T-Shirts';
    else if (text.match(/\b(polo)\b/)) this.category = 'Polo Shirts';
    else if (text.match(/\b(shirt)\b/)) this.category = 'Shirts';
    else if (text.match(/\b(jean)\b/)) this.category = 'Jeans';
    else if (text.match(/\b(trouser|pant)\b/)) this.category = 'Trousers';
    else if (text.match(/\b(short)\b/)) this.category = 'Shorts';
    else if (text.match(/\b(sneaker|trainer)\b/)) this.category = 'Sneakers';
    else if (text.match(/\b(boot)\b/)) this.category = 'Boots';
    else if (text.match(/\b(shoe)\b/)) this.category = 'Shoes';
    else if (text.match(/\b(dress)\b/)) this.category = 'Dresses';
    else this.category = 'Other';
  }
  
  next();
});

// Indexes
productSchema.index({ gender: 1, category: 1 });
productSchema.index({ category: 1, price: 1, material: 1 });
productSchema.index({ brand: 1, price: 1 });
productSchema.index({ brandName: 1 });
productSchema.index({ tags: 1 });
productSchema.index({ isOnSale: 1, price: 1 });
productSchema.index({ name: 'text', description: 'text', tags: 'text' });
productSchema.index({ material: 'text' });
productSchema.index({ price: 1, category: 1, material: 1 });

module.exports = mongoose.model('Product', productSchema);
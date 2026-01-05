/**
 * Smart Category Detection System
 * Uses multiple signals for accurate categorization across multiple brands
 */

// Category keywords with confidence scores (higher = more confident)
const CATEGORY_KEYWORDS = {
  'Hoodies': {
    keywords: ['hoodie', 'hooded', 'hood', 'pullover hoodie', 'zip hoodie'],
    score: 10,
    urlPatterns: ['/hoodie', '/hoodies', '/sweatshirts-hoodies'],
    namePatterns: [/hoodie/i, /hooded/i]
  },
  'Sweatshirts': {
    keywords: ['sweatshirt', 'crew neck', 'pullover', 'sweat'],
    score: 9,
    urlPatterns: ['/sweatshirt', '/sweatshirts'],
    namePatterns: [/sweatshirt/i, /crew neck/i, /pullover/i]
  },
  'Sweaters': {
    keywords: ['sweater', 'cardigan', 'knit', 'knitted', 'jumper'],
    score: 9,
    urlPatterns: ['/sweater', '/sweaters', '/cardigan'],
    namePatterns: [/sweater/i, /cardigan/i, /knit/i, /knitted/i]
  },
  'Leather Jackets': {
    keywords: ['leather jacket', 'leather', 'genuine leather', 'real leather', 'biker jacket'],
    score: 10,
    urlPatterns: ['/leather-jacket', '/leather', '/biker'],
    namePatterns: [/leather jacket/i, /genuine leather/i, /biker jacket/i]
  },
  'Jackets': {
    keywords: ['jacket', 'coat', 'blazer', 'varsity', 'bomber', 'puffer', 'parka'],
    score: 8,
    urlPatterns: ['/jacket', '/jackets', '/outerwear', '/coat'],
    namePatterns: [/jacket/i, /coat/i, /blazer/i, /varsity/i, /bomber/i, /puffer/i]
  },
  'T-Shirts': {
    keywords: ['t-shirt', 'tshirt', 'tee', 't shirt', 'tank top', 'vest'],
    score: 9,
    urlPatterns: ['/t-shirt', '/t-shirts', '/tshirt', '/tee'],
    namePatterns: [/t-shirt/i, /tshirt/i, /\btee\b/i, /tank top/i]
  },
  'Polo Shirts': {
    keywords: ['polo', 'polo shirt', 'polo t-shirt'],
    score: 10,
    urlPatterns: ['/polo', '/polos'],
    namePatterns: [/polo/i]
  },
  'Shirts': {
    keywords: ['shirt', 'formal shirt', 'dress shirt', 'shacket', 'overshirt'],
    score: 7,
    urlPatterns: ['/shirt', '/shirts', '/shackets'],
    namePatterns: [/shirt/i, /shacket/i, /overshirt/i]
  },
  'Jeans': {
    keywords: ['jean', 'denim', 'jeans'],
    score: 10,
    urlPatterns: ['/jean', '/jeans', '/denim'],
    namePatterns: [/jean/i, /denim/i]
  },
  'Trousers': {
    keywords: ['trouser', 'pant', 'chino', 'khaki', 'cargo', 'dress pant'],
    score: 9,
    urlPatterns: ['/trouser', '/trousers', '/pants', '/chinos'],
    namePatterns: [/trouser/i, /\bpant/i, /chino/i, /khaki/i, /cargo/i]
  },
  'Shorts': {
    keywords: ['short', 'bermuda', 'cargo short'],
    score: 10,
    urlPatterns: ['/short', '/shorts'],
    namePatterns: [/short/i, /bermuda/i]
  },
  'Dresses': {
    keywords: ['dress', 'jumpsuit', 'romper', 'playsuit'],
    score: 10,
    urlPatterns: ['/dress', '/dresses', '/jumpsuit', '/jumpsuits'],
    namePatterns: [/dress/i, /jumpsuit/i, /romper/i, /playsuit/i]
  },
  'Sneakers': {
    keywords: ['sneaker', 'trainer', 'running shoe', 'canvas', 'athletic shoe'],
    score: 9,
    urlPatterns: ['/sneaker', '/sneakers', '/trainer', '/footwear'],
    namePatterns: [/sneaker/i, /trainer/i, /canvas/i]
  },
  'Boots': {
    keywords: ['boot', 'ankle boot', 'combat boot', 'hiking boot'],
    score: 10,
    urlPatterns: ['/boot', '/boots'],
    namePatterns: [/boot/i]
  },
  'Shoes': {
    keywords: ['shoe', 'loafer', 'oxford', 'derby', 'formal shoe'],
    score: 7,
    urlPatterns: ['/shoe', '/shoes', '/footwear'],
    namePatterns: [/shoe/i, /loafer/i, /oxford/i, /derby/i]
  },
  'Sandals': {
    keywords: ['sandal', 'flip flop', 'slider', 'slide'],
    score: 10,
    urlPatterns: ['/sandal', '/sandals'],
    namePatterns: [/sandal/i, /flip flop/i, /slider/i, /slide/i]
  },
  'Bags': {
    keywords: ['bag', 'backpack', 'rucksack', 'handbag', 'tote', 'messenger'],
    score: 9,
    urlPatterns: ['/bag', '/bags', '/backpack', '/backpacks'],
    namePatterns: [/bag/i, /backpack/i, /rucksack/i, /handbag/i, /tote/i]
  },
  'Accessories': {
    keywords: ['accessory', 'belt', 'cap', 'hat', 'scarf', 'watch', 'sunglass', 'wallet', 'keychain'],
    score: 5,
    urlPatterns: ['/accessory', '/accessories', '/belt', '/watch', '/sunglass'],
    namePatterns: [/belt/i, /cap/i, /hat/i, /scarf/i, /watch/i, /sunglass/i, /wallet/i]
  },
  'Waistcoats': {
    keywords: ['waistcoat', 'vest', 'gilet'],
    score: 10,
    urlPatterns: ['/waistcoat', '/waistcoats', '/vest'],
    namePatterns: [/waistcoat/i, /gilet/i]
  },
  'Kurtas': {
    keywords: ['kurta', 'kameez', 'shalwar kameez', 'pakistani'],
    score: 10,
    urlPatterns: ['/kurta', '/kameez', '/shalwar'],
    namePatterns: [/kurta/i, /kameez/i, /shalwar/i]
  }
};

// Gender detection patterns
const GENDER_PATTERNS = {
  'Men': {
    keywords: ['men', "men's", 'mens', 'male', 'man', 'gents', 'gentlemen'],
    urlPatterns: ['/men', '/mens', '/male', '/gents'],
    score: 10
  },
  'Women': {
    keywords: ['women', "women's", 'womens', 'ladies', 'lady', 'female', 'girls'],
    urlPatterns: ['/women', '/womens', '/ladies', '/female'],
    score: 10
  },
  'Kids': {
    keywords: ['kids', "kid's", 'children', "children's", 'juniors', 'junior', 'toddler', 'baby', 'infant'],
    urlPatterns: ['/juniors', '/kids', '/children', '/toddler', '/baby'],
    score: 10
  },
  'Unisex': {
    keywords: ['unisex', 'universal', 'all gender', 'gender neutral'],
    urlPatterns: [],
    score: 5
  }
};

/**
 * Detect category using multiple signals
 */
function detectCategory(productName, productUrl, description, sectionGender, breadcrumbs = '') {
  const allText = `${productName} ${description} ${breadcrumbs}`.toLowerCase();
  const urlLower = (productUrl || '').toLowerCase();
  
  const categoryScores = {};
  
  // 1. Check URL patterns (highest priority)
  for (const [category, data] of Object.entries(CATEGORY_KEYWORDS)) {
    let score = 0;
    
    // URL pattern match
    if (data.urlPatterns.some(pattern => urlLower.includes(pattern))) {
      score += data.score * 2; // Double weight for URL
    }
    
    // Name pattern match
    if (data.namePatterns.some(pattern => pattern.test(productName))) {
      score += data.score * 1.5;
    }
    
    // Keyword match in text
    const keywordMatches = data.keywords.filter(keyword => 
      allText.includes(keyword.toLowerCase())
    ).length;
    
    if (keywordMatches > 0) {
      score += (data.score * keywordMatches) / data.keywords.length;
    }
    
    if (score > 0) {
      categoryScores[category] = score;
    }
  }
  
  // 2. Special rules and edge cases
  // Jeans vs Denim - if it says denim in URL/name, it's likely jeans
  if (urlLower.includes('denim') || allText.includes('denim')) {
    categoryScores['Jeans'] = (categoryScores['Jeans'] || 0) + 15;
  }
  
  // Jackets vs Outerwear - if outerwear in URL, prefer Jackets
  if (urlLower.includes('outerwear')) {
    categoryScores['Jackets'] = (categoryScores['Jackets'] || 0) + 12;
  }
  
  // Hoodies are a type of Sweatshirt but more specific
  if (categoryScores['Hoodies'] && categoryScores['Sweatshirts']) {
    if (categoryScores['Hoodies'] > categoryScores['Sweatshirts']) {
      delete categoryScores['Sweatshirts'];
    }
  }
  
  // Leather Jackets are more specific than Jackets
  if (categoryScores['Leather Jackets'] && categoryScores['Jackets']) {
    if (categoryScores['Leather Jackets'] >= categoryScores['Jackets']) {
      delete categoryScores['Jackets'];
    }
  }
  
  // Sneakers are more specific than Shoes
  if (categoryScores['Sneakers'] && categoryScores['Shoes']) {
    if (categoryScores['Sneakers'] >= categoryScores['Shoes']) {
      delete categoryScores['Shoes'];
    }
  }
  
  // Get highest scoring category
  if (Object.keys(categoryScores).length === 0) {
    return 'Other';
  }
  
  const sortedCategories = Object.entries(categoryScores)
    .sort((a, b) => b[1] - a[1]);
  
  return sortedCategories[0][0];
}

/**
 * Detect gender using multiple signals
 */
function detectGender(productName, productUrl, description, sectionGender, breadcrumbs = '') {
  const allText = `${productName} ${description} ${breadcrumbs}`.toLowerCase();
  const urlLower = (productUrl || '').toLowerCase();
  
  const genderScores = {};
  
  // 1. Section gender has highest priority (if provided)
  if (sectionGender) {
    genderScores[sectionGender] = (genderScores[sectionGender] || 0) + 20;
  }
  
  // 2. URL patterns
  for (const [gender, data] of Object.entries(GENDER_PATTERNS)) {
    let score = 0;
    
    if (data.urlPatterns.some(pattern => urlLower.includes(pattern))) {
      score += data.score * 2;
    }
    
    const keywordMatches = data.keywords.filter(keyword => 
      allText.includes(keyword.toLowerCase())
    ).length;
    
    if (keywordMatches > 0) {
      score += data.score * keywordMatches;
    }
    
    if (score > 0) {
      genderScores[gender] = (genderScores[gender] || 0) + score;
    }
  }
  
  // 3. Special rules
  // If in juniors/kids section but no clear gender signal, default to Kids
  if (urlLower.includes('/juniors') || urlLower.includes('/kids')) {
    genderScores['Kids'] = (genderScores['Kids'] || 0) + 15;
  }
  
  // Explicit gender words in name take precedence
  const explicitGenderWords = {
    "men's": 'Men',
    "mens": 'Men',
    "women's": 'Women',
    "womens": 'Women',
    "ladies": 'Women',
    "gentlemen": 'Men'
  };
  
  for (const [word, gender] of Object.entries(explicitGenderWords)) {
    if (allText.includes(word)) {
      genderScores[gender] = (genderScores[gender] || 0) + 25;
    }
  }
  
  // Get highest scoring gender
  if (Object.keys(genderScores).length === 0) {
    return sectionGender || 'Unisex';
  }
  
  const sortedGenders = Object.entries(genderScores)
    .sort((a, b) => b[1] - a[1]);
  
  // Only return if confidence is high enough
  if (sortedGenders[0][1] >= 10) {
    return sortedGenders[0][0];
  }
  
  // Fallback to section gender or Unisex
  return sectionGender || 'Unisex';
}

/**
 * Extract breadcrumbs from HTML (if available)
 */
function extractBreadcrumbs($) {
  const breadcrumbText = [];
  
  // Common breadcrumb selectors
  const selectors = [
    '.breadcrumb a',
    '.breadcrumbs a',
    'nav[aria-label="breadcrumb"] a',
    '.breadcrumb-list a',
    '[itemtype="http://schema.org/BreadcrumbList"] a'
  ];
  
  selectors.forEach(selector => {
    $(selector).each((i, elem) => {
      const text = $(elem).text().trim();
      if (text && !text.toLowerCase().includes('home')) {
        breadcrumbText.push(text);
      }
    });
  });
  
  return breadcrumbText.join(' ').toLowerCase();
}

module.exports = {
  detectCategory,
  detectGender,
  extractBreadcrumbs,
  CATEGORY_KEYWORDS,
  GENDER_PATTERNS
};


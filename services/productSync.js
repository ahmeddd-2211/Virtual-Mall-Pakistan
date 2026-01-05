const Product = require('../models/Product');
const Brand = require('../models/Brand');
const axios = require('axios');
const cheerio = require('cheerio');
const { detectCategory, detectGender, extractBreadcrumbs } = require('./categoryDetector');

/**
 * Adaptive scraper - discovers URLs dynamically from website navigation
 */
async function scrapeOutfitters(brand) {
  try {
    console.log(`🔍 Starting adaptive scraping for ${brand.name}...\n`);
    
    const baseUrl = brand.website;
    const allProducts = [];
    const visitedUrls = new Set();
    const productUrls = new Set();
    
    // Step 1: Start from homepage and discover navigation links
    console.log(`📄 Step 1: Fetching homepage to discover navigation...`);
    try {
      const homeResponse = await axios.get(baseUrl, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
        },
        timeout: 30000
      });
      
      const $home = cheerio.load(homeResponse.data);
      visitedUrls.add(baseUrl);
      
      // Extract all navigation/category links
      const categoryLinks = new Set();
      
      // Look for navigation menus, category links, collection links
      const navSelectors = [
        'nav a[href]',
        '.nav a[href]',
        '.navigation a[href]',
        '.menu a[href]',
        '.header a[href]',
        'a[href*="/collections"]',
        'a[href*="/category"]',
        'a[href*="/shop"]',
        'a[href*="/men"]',
        'a[href*="/women"]',
        'a[href*="/kids"]',
        'a[href*="/juniors"]',
        '.category-link a[href]',
        '.collection-link a[href]'
      ];
      
      navSelectors.forEach(selector => {
        $(selector).each((i, elem) => {
          const href = $home(elem).attr('href');
          if (href) {
            let fullUrl = href.startsWith('http') ? href : new URL(href, baseUrl).href;
            fullUrl = fullUrl.split('?')[0].split('#')[0];
            
            // Filter to only relevant links
            const urlLower = fullUrl.toLowerCase();
            if (urlLower.includes(baseUrl.toLowerCase()) &&
                (urlLower.includes('/collections/') ||
                 urlLower.includes('/category/') ||
                 urlLower.includes('/shop/') ||
                 urlLower.includes('/men') ||
                 urlLower.includes('/women') ||
                 urlLower.includes('/kids') ||
                 urlLower.includes('/juniors')) &&
                !urlLower.includes('mailto:') &&
                !urlLower.includes('tel:') &&
                !urlLower.includes('.jpg') &&
                !urlLower.includes('.png') &&
                !urlLower.includes('#') &&
                fullUrl.length < 200) {
              categoryLinks.add(fullUrl);
            }
          }
        });
      });
      
      console.log(`✅ Found ${categoryLinks.size} potential category/section links`);
      
      // Step 2: Visit each category/section page and extract product links
      console.log(`\n📦 Step 2: Visiting category pages to find products...\n`);
      
      let pagesVisited = 0;
      for (const categoryUrl of Array.from(categoryLinks)) {
        if (visitedUrls.has(categoryUrl)) continue;
        if (pagesVisited >= 50) break; // Limit to avoid infinite loops
        
        try {
          await new Promise(resolve => setTimeout(resolve, 800)); // Delay between requests
          
          const catResponse = await axios.get(categoryUrl, {
            headers: {
              'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
            },
            timeout: 20000,
            validateStatus: (status) => status < 500
          });
          
          if (catResponse.status === 200) {
            visitedUrls.add(categoryUrl);
            pagesVisited++;
            
            const $cat = cheerio.load(catResponse.data);
            
            // Extract product links from this page
            const pageProductLinks = extractProductLinks($cat, baseUrl, categoryUrl);
            
            if (pageProductLinks.size > 0) {
              console.log(`  ✅ ${categoryUrl}: Found ${pageProductLinks.size} products`);
              pageProductLinks.forEach(url => productUrls.add(url));
            }
          }
        } catch (err) {
          // Skip failed pages
          continue;
        }
      }
      
      console.log(`\n✅ Discovered ${productUrls.size} unique product URLs`);
      
    } catch (err) {
      console.log(`⚠️  Error discovering URLs: ${err.message}`);
      console.log(`💡 Falling back to direct product discovery...\n`);
    }
    
    // Step 3: Also try to discover products from common paths
    console.log(`\n🔍 Step 3: Trying common product discovery paths...\n`);
    
    const commonPaths = [
      '/collections/all',
      '/products',
      '/shop',
      '/collections/men',
      '/collections/women',
      '/collections/kids',
      '/collections/juniors'
    ];
    
    for (const path of commonPaths) {
      const testUrl = `${baseUrl}${path}`;
      if (visitedUrls.has(testUrl)) continue;
      
      try {
        await new Promise(resolve => setTimeout(resolve, 500));
        
        const response = await axios.get(testUrl, {
          headers: {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
          },
          timeout: 20000,
          validateStatus: (status) => status < 500
        });
        
        if (response.status === 200) {
          visitedUrls.add(testUrl);
          const $ = cheerio.load(response.data);
          const links = extractProductLinks($, baseUrl, testUrl);
          
          if (links.size > 0) {
            console.log(`  ✅ ${testUrl}: Found ${links.size} products`);
            links.forEach(url => productUrls.add(url));
          }
        }
      } catch (err) {
        continue;
      }
    }
    
    // Step 4: Scrape all discovered products
    console.log(`\n📦 Step 4: Scraping ${productUrls.size} products...\n`);
    
    if (productUrls.size === 0) {
      console.log(`⚠️  No products found! Please check the website URL.`);
      return { success: false, error: 'No products discovered' };
    }
    
    let scrapedCount = 0;
    let savedCount = 0;
    
    for (const productUrl of Array.from(productUrls)) {
      try {
        await new Promise(resolve => setTimeout(resolve, 1000)); // Delay to avoid rate limiting
        
        // Determine gender from URL
        let defaultGender = 'Unisex';
        const urlLower = productUrl.toLowerCase();
        if (urlLower.includes('/men') || urlLower.includes('/mens') || urlLower.includes('/male')) {
          defaultGender = 'Men';
        } else if (urlLower.includes('/women') || urlLower.includes('/womens') || urlLower.includes('/ladies')) {
          defaultGender = 'Women';
        } else if (urlLower.includes('/kids') || urlLower.includes('/juniors') || urlLower.includes('/children')) {
          defaultGender = 'Kids';
        }
        
        const product = await scrapeProductPage(productUrl, brand, defaultGender);
        
        if (product && product.name && product.price > 0 && product.price < 100000) {
          // Save to database
          try {
            await Product.findOneAndUpdate(
              { productUrl: product.productUrl },
              {
                ...product,
                brand: brand._id,
                brandName: brand.name,
                source: 'SCRAPED',
                lastUpdated: Date.now(),
                currency: 'PKR',
                gender: product.gender
              },
              { upsert: true, new: true, setDefaultsOnInsert: true, runValidators: true }
            );
            
            allProducts.push(product);
            savedCount++;
            scrapedCount++;
            console.log(`  ✅ [${savedCount}/${productUrls.size}] ${product.name} - PKR ${product.price.toLocaleString()} [${product.gender}]`);
          } catch (saveErr) {
            console.warn(`  ⚠️  Failed to save: ${product.name} - ${saveErr.message}`);
          }
        }
      } catch (err) {
        // Silent fail for individual products
      }
    }
    
    // Update brand
    await Brand.findByIdAndUpdate(brand._id, { 
      lastSync: Date.now(),
      isActive: true
    });
    
    console.log(`\n${'='.repeat(60)}`);
    console.log(`✅ SCRAPING COMPLETE!`);
    console.log(`📦 Products discovered: ${productUrls.size}`);
    console.log(`✅ Products saved: ${savedCount}`);
    console.log(`${'='.repeat(60)}\n`);
    
    return { 
      success: true, 
      count: savedCount,
      successCount: savedCount,
      errorCount: productUrls.size - savedCount
    };
  } catch (error) {
    console.error(`❌ Error scraping ${brand.name}:`, error.message);
    return { success: false, error: error.message };
  }
}

// ... existing code ...

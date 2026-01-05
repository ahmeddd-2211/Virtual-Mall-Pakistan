# 📚 Complete Guide: Scraping Real Data from Outfitters

This guide will walk you through scraping real product data from Outfitters website and displaying it on your virtual mall.

---

## 🎯 Method 1: Using Node.js Script (Easiest)

### Step 1: Make sure Outfitters brand exists
```bash
node scripts\addOutfitters.js
```

### Step 2: Run the scraping script
```bash
node scripts\scrapeOutfitters.js
```

This will:
- ✅ Find all product links on Outfitters website
- ✅ Visit each product page
- ✅ Extract: name, price, images, sizes, colors, material, category, gender
- ✅ Auto-categorize products (Men/Women, Hoodies/Shirts/etc.)
- ✅ Save everything to your database
- ✅ Show progress in real-time

**Time:** Usually 5-15 minutes depending on number of products

### Step 3: View your products
1. Open browser: `http://localhost:5000`
2. Refresh the page (F5)
3. All scraped products will appear automatically!

---

## 🎯 Method 2: Using Postman/API (For Automation)

### Step 1: Get Brand ID
**Request:**
```
GET http://localhost:5000/api/brands
```

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "_id": "650abc123def456",
      "name": "Outfitters",
      "slug": "outfitters",
      ...
    }
  ]
}
```

**Copy the `_id` value** (e.g., `650abc123def456`)

### Step 2: Trigger Scraping
**Request:**
```
POST http://localhost:5000/api/admin/sync/650abc123def456
```
(Replace `650abc123def456` with your actual brand ID)

**Response:**
```json
{
  "success": true,
  "count": 150,
  "successCount": 148,
  "errorCount": 2
}
```

This means:
- Found 150 products
- Successfully saved 148
- 2 had errors

### Step 3: View Products
Visit `http://localhost:5000` and refresh - products will appear!

---

## 🎯 Method 3: Delete Old Data & Re-scrape (Fresh Start)

### Step 1: Delete all products (optional)
**Request:**
```
DELETE http://localhost:5000/api/admin/products/all?confirm=true
```

### Step 2: Run scraping (choose Method 1 or 2 above)

---

## 📊 What Gets Scraped?

The scraper automatically extracts:

✅ **Product Details:**
- Name
- Price (current & original for sale items)
- Description
- Images (all product photos)
- Sizes available
- Colors available
- Material/Fabric
- Stock status

✅ **Auto-Categorization:**
- Gender (Men/Women/Unisex) - detected from name/description
- Category (Shirts, Jeans, Jackets, Hoodies, etc.)
- Subcategory (if applicable)

✅ **Metadata:**
- Product URL (link back to original)
- Tags (auto-generated)
- Discount percentage (if on sale)

---

## 🔍 How It Works

1. **Discovery Phase:**
   - Visits Outfitters website
   - Finds all product listing pages
   - Extracts all product links

2. **Scraping Phase:**
   - Visits each product page one by one
   - Extracts product details using smart selectors
   - Handles different page layouts automatically
   - Adds delays to prevent rate limiting

3. **Processing Phase:**
   - Auto-detects gender from name/description
   - Auto-categorizes based on keywords
   - Calculates discounts
   - Normalizes data format

4. **Storage Phase:**
   - Saves to MongoDB
   - Updates existing products (no duplicates)
   - Links products to brand

---

## 🐛 Troubleshooting

### Problem: No products found
**Solution:**
- Check if Outfitters website is accessible
- Verify brand website URL in database: `GET http://localhost:5000/api/brands`
- Check server logs for errors

### Problem: Scraping fails/timeout
**Solution:**
- Website might be slow or blocking requests
- Try again after a few minutes
- Check your internet connection

### Problem: Products appear but images are broken
**Solution:**
- Some websites block hotlinking images
- The scraper tries to get direct image URLs
- This is normal for some sites - images may need to be re-hosted

### Problem: Wrong categories/gender detected
**Solution:**
- The auto-detection uses keywords
- You can manually update products via API: `PUT http://localhost:5000/api/products/:productId`
- Or improve the detection logic in `models/Product.js`

---

## ⚡ Quick Commands Reference

```bash
# Check current products count
node scripts\testAPI.js

# Add Outfitters brand
node scripts\addOutfitters.js

# Scrape products
node scripts\scrapeOutfitters.js

# Add test products (for testing UI)
node scripts\addTestProducts.js
```

---

## 🎉 Success Checklist

After scraping, verify:

- [ ] Products appear on website: `http://localhost:5000`
- [ ] Filters work (category, gender, price)
- [ ] Search works (try "leather jackets under 5000")
- [ ] Images load correctly
- [ ] Product details are accurate
- [ ] Pagination works

---

## 🔄 Updating Products Later

Products are automatically updated when you re-run scraping (no duplicates created).

To force fresh scrape:
1. Delete products: `DELETE http://localhost:5000/api/admin/products/all?confirm=true`
2. Re-scrape: `node scripts\scrapeOutfitters.js`

---

**Need Help?** Check server terminal for detailed logs during scraping!


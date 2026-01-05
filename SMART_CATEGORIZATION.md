# 🧠 Smart Categorization System

## ✅ **What's New**

A **multi-signal categorization engine** that uses multiple data points to accurately classify products across multiple brands.

---

## 🎯 **How It Works**

### **1. Multi-Signal Detection**

The system uses **4 main signals** for categorization:

#### **Signal 1: URL Patterns** (Highest Priority)
- `/men/sweatshirts-hoodies` → Category: Hoodies, Gender: Men
- `/women/dresses-jumpsuits` → Category: Dresses, Gender: Women
- URL patterns have **double weight** in scoring

#### **Signal 2: Product Name**
- "Men's Leather Jacket" → Category: Leather Jackets, Gender: Men
- "Women's Floral Dress" → Category: Dresses, Gender: Women
- Name patterns have **1.5x weight**

#### **Signal 3: Description Keywords**
- Analyzes full product description for category keywords
- Multiple keyword matches increase confidence

#### **Signal 4: Breadcrumbs**
- Extracts navigation breadcrumbs from page
- Adds context: "Men > Outerwear > Jackets"

---

### **2. Scoring System**

Each category has:
- **Base score** (confidence level)
- **Keywords** (words that indicate this category)
- **URL patterns** (URL structures that indicate category)
- **Name patterns** (regex patterns for product names)

**Final score = URL score × 2 + Name score × 1.5 + Keyword matches**

Highest score wins!

---

### **3. Gender Detection**

Uses same multi-signal approach:
1. **Section context** (20 points) - If scraping from `/women` section
2. **URL patterns** (20 points) - `/women/`, `/men/`, etc.
3. **Explicit words** (25 points) - "women's", "men's", "ladies"
4. **Keyword matches** (10 points) - Gender-specific keywords

---

## 📊 **Example**

**Product:** "Embroidered Floral Maxi Dress"
**URL:** `https://outfitters.com.pk/women/dresses-jumpsuits/product123`
**Section:** Women

**Category Detection:**
- URL `/dresses-jumpsuits` → Dresses: 20 points
- Name "Dress" → Dresses: 15 points  
- Keyword "dress" → Dresses: 10 points
- **Total: 45 points** → Category: **Dresses** ✅

**Gender Detection:**
- Section "Women" → Women: 20 points
- URL `/women/` → Women: 20 points
- **Total: 40 points** → Gender: **Women** ✅

---

## 🔧 **Extending for New Brands**

To add support for new brands, you can customize:

### **1. Brand-Specific Category Keywords**

Edit `services/categoryDetector.js`:

```javascript
const CATEGORY_KEYWORDS = {
  'New Category': {
    keywords: ['keyword1', 'keyword2'],
    score: 10,
    urlPatterns: ['/new-category'],
    namePatterns: [/new category/i]
  }
};
```

### **2. Brand-Specific Rules**

Add special handling in `detectCategory()` function:

```javascript
// Special rule for Brand X
if (brand.name === 'Brand X') {
  // Custom logic
}
```

---

## 🎯 **Benefits**

1. ✅ **Accurate** - Uses multiple signals, not just one
2. ✅ **Scalable** - Works across different brands
3. ✅ **Maintainable** - Easy to add new categories/keywords
4. ✅ **Confident** - Scoring system ensures only high-confidence matches
5. ✅ **Flexible** - Can be extended for brand-specific rules

---

## 📈 **Accuracy Improvements**

**Before:**
- Simple keyword matching
- Many false positives
- Women's items → Unisex ❌
- Wrong categories ❌

**After:**
- Multi-signal detection
- High-confidence scoring
- Section context priority
- Accurate gender detection ✅
- Correct categories ✅

---

## 🔍 **Debugging**

To see what category/gender was detected, check the product in database:

```javascript
// The smart detector logs its decisions
// Check terminal output during scraping
```

---

**This system will handle multiple brands accurately!** 🚀


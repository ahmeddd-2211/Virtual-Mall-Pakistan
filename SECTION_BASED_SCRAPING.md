# 🎯 Section-Based Scraping for Outfitters

## ✅ **What Changed**

The scraper now navigates through **Men**, **Women**, and **Juniors** sections separately and automatically categorizes products based on which section they're scraped from.

---

## 📋 **How It Works**

### **1. Section Navigation**
The scraper visits:
- `/men` - All men's products
- `/women` - All women's products  
- `/juniors` - All kids/juniors products

### **2. Category Navigation**
Within each section, it navigates through subcategories:
- Sweatshirts & Hoodies
- Sweaters
- Outerwear
- Shirts/Shackets
- T-Shirts
- Polos
- Jeans
- Trousers
- Shorts
- Activewear
- Footwear
- Accessories
- etc.

### **3. Automatic Categorization**
- Products from `/men` → Gender: **Men**
- Products from `/women` → Gender: **Women**
- Products from `/juniors` → Gender: **Kids**

---

## 🚀 **Usage**

Just run the scraping script as before:

```bash
node scripts\scrapeOutfitters.js
```

**What you'll see:**
```
============================================================
👔 Scraping Men Section
============================================================

📄 Fetching Men main page: https://www.outfitters.com.pk/men
  ✅ Found 150 products on Men main page
    ✅ Scraped & Saved [1]: Product Name - PKR 2,990 [Men]
    ✅ Scraped & Saved [2]: Product Name - PKR 3,490 [Men]
  📂 Fetching Men > sweatshirts-hoodies
    ✅ Found 50 products in sweatshirts-hoodies
    ✅ Scraped & Saved [3]: Product Name - PKR 4,990 [Men]
  ...

============================================================
👔 Scraping Women Section
============================================================
...

============================================================
👔 Scraping Juniors Section
============================================================
...
```

---

## 📊 **Benefits**

1. ✅ **Better Organization** - Products automatically tagged with correct gender
2. ✅ **Complete Coverage** - Scrapes all categories within each section
3. ✅ **Easy Filtering** - Filter by Men/Women/Kids on your website
4. ✅ **Structured Data** - Products are properly categorized from the start

---

## 🔧 **Customizing Categories**

You can edit the subcategories in `services/productSync.js`:

```javascript
const sections = [
  {
    name: 'Men',
    url: `${baseUrl}/men`,
    gender: 'Men',
    subcategories: [
      'sweatshirts-hoodies',
      'sweaters',
      // Add more categories here
    ]
  },
  // ...
]
```

If Outfitters adds new categories, just add them to the `subcategories` array!

---

## 💡 **Note**

The scraper automatically detects if a category URL doesn't exist and skips it gracefully, so you can include all possible categories without worrying about errors.

---

**Ready to scrape with better categorization!** 🎉


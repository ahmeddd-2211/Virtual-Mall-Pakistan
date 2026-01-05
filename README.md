# 🛍️ Virtual Mall Pakistan

A comprehensive e-commerce aggregation platform for Pakistani fashion brands, featuring automated product scraping, smart categorization, and advanced filtering.

## ✨ Features

- **Multi-Brand Support**: Aggregate products from multiple Pakistani fashion brands
- **Smart Categorization**: AI-powered product categorization using multi-signal detection
- **Automated Scraping**: Automatic product discovery and synchronization
- **Advanced Filtering**: Filter by price, category, gender, brand, and more
- **Sale Items**: Automatic detection and display of sale items
- **Responsive Design**: Modern, mobile-friendly interface
- **Real-time Updates**: Products saved immediately as they're scraped

## 🚀 Quick Start

### Prerequisites

- Node.js (v14 or higher)
- MongoDB (local or cloud instance)
- Git

### Installation

1. **Clone the repository**
   ```bash
   git clone <your-repo-url>
   cd server
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   ```bash
   cp .env.example .env
   ```
   
   Edit `.env` and configure:
   ```env
   PORT=5000
   MONGODB_URI=mongodb://localhost:27017/virtual-mall
   NODE_ENV=development
   ```

4. **Start MongoDB**
   ```bash
   # Windows
   net start MongoDB
   
   # Or use MongoDB Compass
   ```

5. **Run the server**
   ```bash
   npm run dev
   ```

6. **Add a brand and start scraping**
   ```bash
   node scripts/addOutfitters.js
   node scripts/scrapeOutfitters.js
   ```

7. **Visit the website**
   ```
   http://localhost:5000
   ```

## 📁 Project Structure

```
server/
├── models/          # MongoDB schemas (Product, Brand)
├── routes/          # API routes (products, brands, admin)
├── services/        # Business logic (scraping, categorization)
├── scripts/         # Utility scripts
├── public/          # Frontend files (HTML, CSS, JS)
└── index.js         # Main server file
```

## 🔧 Available Scripts

- `npm start` - Start production server
- `npm run dev` - Start development server with nodemon
- `node scripts/addOutfitters.js` - Add Outfitters brand
- `node scripts/scrapeOutfitters.js` - Start scraping
- `node scripts/checkProducts.js` - Check database products

## 📚 API Endpoints

### Products
- `GET /api/products` - Get all products (with filters)
- `GET /api/products/:id` - Get single product
- `GET /api/products/sale` - Get sale items

### Brands
- `GET /api/brands` - Get all brands
- `POST /api/brands` - Add new brand

### Admin
- `GET /api/admin/dashboard` - Admin dashboard stats
- `POST /api/admin/sync/:brandId` - Sync products for a brand
- `DELETE /api/admin/products/all?confirm=true` - Delete all products

## 🧠 Smart Categorization

The system uses multi-signal detection for accurate categorization:
- URL patterns
- Product name analysis
- Description keywords
- Breadcrumb navigation
- Section context

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📝 License

ISC

## 👥 Authors

- Your Name
- Your Friend's Name

---

**Built with ❤️ for Pakistani e-commerce**


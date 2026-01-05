const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const helmet = require('helmet');
const compression = require('compression');
const rateLimit = require('express-rate-limit');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

// Security middleware - configure CSP to allow images and necessary scripts
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'", "'unsafe-inline'", "'unsafe-hashes'", "https://cdnjs.cloudflare.com"],
      scriptSrcAttr: ["'unsafe-inline'"], // Allow inline event handlers
      styleSrc: ["'self'", "'unsafe-inline'", "https://cdnjs.cloudflare.com"],
      imgSrc: ["'self'", "data:", "https:", "http:", "https://via.placeholder.com", "https://www.outfitters.com.pk"],
      fontSrc: ["'self'", "https://cdnjs.cloudflare.com"],
      connectSrc: ["'self'"]
    }
  }
}));
app.use(compression());

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100 // limit each IP to 100 requests per windowMs
});
app.use('/api/', limiter);

// Middleware
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Health check (MOVE THIS BEFORE OTHER ROUTES)
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    message: 'Virtual Mall API is running',
    timestamp: new Date().toISOString()
  });
});

// Serve static files from public directory
app.use(express.static('public'));

// Routes
app.use('/api/products', require('./routes/products'));
app.use('/api/brands', require('./routes/brands'));
app.use('/api/filters', require('./routes/filters'));
app.use('/api/admin', require('./routes/admin'));

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(err.status || 500).json({
    success: false,
    error: err.message || 'Internal Server Error'
  });
});

// 404 handler for API routes (MUST BE AFTER ALL API ROUTES)
app.use('/api/*', (req, res) => {
  res.status(404).json({
    success: false,
    error: 'API route not found'
  });
});

// Serve frontend for all other routes (MUST BE LAST)
app.get('*', (req, res) => {
  res.sendFile(__dirname + '/public/index.html');
});

// Database connection
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/virtual-mall', {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(() => console.log('✅ MongoDB connected successfully'))
.catch(err => console.error('❌ MongoDB connection error:', err));

// Schedule automatic sync (optional - using node-cron)
if (process.env.ENABLE_AUTO_SYNC === 'true') {
  const cron = require('node-cron');
  const { syncAllBrands } = require('./services/productSync');
  
  // Sync daily at 2 AM
  cron.schedule('0 2 * * *', async () => {
    console.log('🔄 Starting scheduled sync...');
    try {
      const results = await syncAllBrands();
      console.log('✅ Scheduled sync completed:', results);
    } catch (error) {
      console.error('❌ Scheduled sync error:', error);
    }
  });
}

app.listen(PORT, () => {
  console.log(`🚀 Virtual Mall API running on port ${PORT}`);
  console.log(`📍 Health check: http://localhost:${PORT}/api/health`);
  console.log(`📊 Admin dashboard: http://localhost:${PORT}/api/admin/dashboard`);
});
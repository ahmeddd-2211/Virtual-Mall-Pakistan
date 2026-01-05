const mongoose = require('mongoose');

const brandSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    unique: true,
    trim: true
  },
  slug: {
    type: String,
    required: true,
    unique: true,
    lowercase: true
  },
  website: {
    type: String,
    required: true
  },
  logo: {
    type: String
  },
  description: {
    type: String,
    trim: true
  },
  integrationType: {
    type: String,
    enum: ['API', 'MANUAL', 'SCRAPED', 'HYBRID'],
    default: 'MANUAL'
  },
  apiEndpoint: {
    type: String
  },
  apiKey: {
    type: String
  },
  apiConfig: {
    type: mongoose.Schema.Types.Mixed
  },
  isActive: {
    type: Boolean,
    default: true
  },
  lastSync: {
    type: Date
  },
  syncFrequency: {
    type: String,
    enum: ['HOURLY', 'DAILY', 'WEEKLY', 'MANUAL'],
    default: 'DAILY'
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Brand', brandSchema);


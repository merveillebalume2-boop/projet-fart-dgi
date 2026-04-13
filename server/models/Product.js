const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  name: { type: String, required: true },
  description: { type: String },
  priceHT: { type: Number, required: true },
  currency: { type: String, enum: ['CDF', 'USD'], default: 'CDF' },
  category: { type: String },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Product', productSchema);

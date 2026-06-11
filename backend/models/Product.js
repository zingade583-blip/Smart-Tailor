const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  category: {
    type: String,
    enum: ['Shirt', 'Pant', 'Kurta', 'Blouse', 'Sherwani', 'Custom'],
    required: true,
  },
  price: { type: Number, required: true },
  description: { type: String },
  estimatedDays: { type: Number, required: true, default: 3 },
  isActive: { type: Boolean, default: true },
}, { timestamps: true });

module.exports = mongoose.model('Product', productSchema);

const mongoose = require('mongoose');

const designSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  category: {
    type: String,
    enum: ['Shirt Designs', 'Pant Designs', 'Kurta Designs', 'Blouse Designs', 'Other'],
    required: true,
  },
  imageUrl: { type: String },
  description: { type: String },
}, { timestamps: true });

module.exports = mongoose.model('Design', designSchema);

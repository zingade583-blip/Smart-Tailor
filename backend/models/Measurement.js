const mongoose = require('mongoose');

const measurementSchema = new mongoose.Schema({
  customer: { type: mongoose.Schema.Types.ObjectId, ref: 'Customer', required: true },
  chest: { type: Number },
  waist: { type: Number },
  shoulder: { type: Number },
  sleeve: { type: Number },
  neck: { type: Number },
  hip: { type: Number },
  length: { type: Number },
  notes: { type: String },
  label: { type: String, default: 'Standard' },
}, { timestamps: true });

module.exports = mongoose.model('Measurement', measurementSchema);

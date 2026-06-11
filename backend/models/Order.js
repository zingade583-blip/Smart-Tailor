const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema({
  orderId: { type: String, unique: true },
  customer: { type: mongoose.Schema.Types.ObjectId, ref: 'Customer', required: true },
  product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
  design: { type: mongoose.Schema.Types.ObjectId, ref: 'Design' },
  measurement: { type: mongoose.Schema.Types.ObjectId, ref: 'Measurement' },
  worker: { type: mongoose.Schema.Types.ObjectId, ref: 'Worker' },
  price: { type: Number, required: true },
  advancePaid: { type: Number, default: 0 },
  deliveryDate: { type: Date, required: true },
  status: {
    type: String,
    enum: ['Order Created', 'Stitching', 'Ready', 'Delivered'],
    default: 'Order Created',
  },
  notes: { type: String },
  statusHistory: [{
    status: String,
    changedAt: { type: Date, default: Date.now },
    note: String,
  }],
  qrCode: { type: String },
}, { timestamps: true });

// Auto-generate Order ID before saving
orderSchema.pre('save', async function (next) {
  if (this.orderId) return next();
  const year = new Date().getFullYear();
  const count = await mongoose.model('Order').countDocuments();
  this.orderId = `ST-${year}-${String(count + 1).padStart(3, '0')}`;
  next();
});

module.exports = mongoose.model('Order', orderSchema);

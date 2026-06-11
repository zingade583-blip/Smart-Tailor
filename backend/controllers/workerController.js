const Worker = require('../models/Worker');
const Order = require('../models/Order');

exports.getWorkers = async (req, res) => {
  try {
    const workers = await Worker.find({ isActive: true }).sort({ createdAt: -1 });
    res.json({ success: true, data: workers });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.createWorker = async (req, res) => {
  try {
    const worker = await Worker.create(req.body);
    res.status(201).json({ success: true, data: worker });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.updateWorker = async (req, res) => {
  try {
    const worker = await Worker.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!worker) return res.status(404).json({ success: false, message: 'Worker not found' });
    res.json({ success: true, data: worker });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.deleteWorker = async (req, res) => {
  try {
    await Worker.findByIdAndUpdate(req.params.id, { isActive: false });
    res.json({ success: true, message: 'Worker removed' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.getWorkerOrders = async (req, res) => {
  try {
    const orders = await Order.find({ worker: req.params.id })
      .populate('customer', 'name phone')
      .populate('product', 'name')
      .sort({ createdAt: -1 });
    res.json({ success: true, data: orders });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

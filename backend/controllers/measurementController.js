const Measurement = require('../models/Measurement');

exports.getMeasurements = async (req, res) => {
  try {
    const measurements = await Measurement.find({ customer: req.params.customerId }).sort({ createdAt: -1 });
    res.json({ success: true, data: measurements });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.createMeasurement = async (req, res) => {
  try {
    const measurement = await Measurement.create({ ...req.body, customer: req.params.customerId });
    res.status(201).json({ success: true, data: measurement });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.updateMeasurement = async (req, res) => {
  try {
    const measurement = await Measurement.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!measurement) return res.status(404).json({ success: false, message: 'Measurement not found' });
    res.json({ success: true, data: measurement });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.deleteMeasurement = async (req, res) => {
  try {
    await Measurement.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Measurement deleted' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

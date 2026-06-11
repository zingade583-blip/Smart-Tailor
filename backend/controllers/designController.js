const Design = require('../models/Design');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Ensure uploads folder exists
const uploadDir = path.join(__dirname, '../uploads/designs');
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename: (req, file, cb) => cb(null, `design-${Date.now()}${path.extname(file.originalname)}`),
});
const upload = multer({ storage, limits: { fileSize: 5 * 1024 * 1024 } });

exports.uploadMiddleware = upload.single('image');

exports.getDesigns = async (req, res) => {
  try {
    const { category } = req.query;
    const query = category ? { category } : {};
    const designs = await Design.find(query).sort({ createdAt: -1 });
    res.json({ success: true, data: designs });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.createDesign = async (req, res) => {
  try {
    const imageUrl = req.file ? `/uploads/designs/${req.file.filename}` : null;
    const design = await Design.create({ ...req.body, imageUrl });
    res.status(201).json({ success: true, data: design });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.updateDesign = async (req, res) => {
  try {
    const updateData = { ...req.body };
    if (req.file) updateData.imageUrl = `/uploads/designs/${req.file.filename}`;
    const design = await Design.findByIdAndUpdate(req.params.id, updateData, { new: true });
    if (!design) return res.status(404).json({ success: false, message: 'Design not found' });
    res.json({ success: true, data: design });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.deleteDesign = async (req, res) => {
  try {
    await Design.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Design deleted' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const connectDB = require('./config/db');
const errorHandler = require('./middleware/error');

// Route imports
const authRoutes = require('./routes/auth');
const customerRoutes = require('./routes/customers');
const orderRoutes = require('./routes/orders');
const { productRouter, designRouter, workerRouter, dashRouter } = require('./routes/other');

// Connect to MongoDB
connectDB();

const app = express();

// Middleware
app.use(cors({ origin: process.env.CLIENT_URL || '*', credentials: true }));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Static files for uploaded designs
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/customers', customerRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/products', productRouter);
app.use('/api/designs', designRouter);
app.use('/api/workers', workerRouter);
app.use('/api/dashboard', dashRouter);

// Health check
app.get('/api/health', (req, res) => res.json({ status: 'ok', message: 'Smart Tailor API Running' }));

// Error handler
app.use(errorHandler);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Smart Tailor Server running on port ${PORT}`);
  console.log(`📝 Mode: ${process.env.NODE_ENV}`);
});

module.exports = app;

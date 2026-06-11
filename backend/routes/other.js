const express = require('express');
const router = express.Router();

// Products
const productRouter = express.Router();
const { getProducts, getProduct, createProduct, updateProduct, deleteProduct } = require('../controllers/productController');
const { protect } = require('../middleware/auth');

productRouter.route('/').get(protect, getProducts).post(protect, createProduct);
productRouter.route('/:id').get(protect, getProduct).put(protect, updateProduct).delete(protect, deleteProduct);

// Designs
const designRouter = express.Router();
const { getDesigns, createDesign, updateDesign, deleteDesign, uploadMiddleware } = require('../controllers/designController');

designRouter.route('/').get(protect, getDesigns).post(protect, uploadMiddleware, createDesign);
designRouter.route('/:id').put(protect, uploadMiddleware, updateDesign).delete(protect, deleteDesign);

// Workers
const workerRouter = express.Router();
const { getWorkers, createWorker, updateWorker, deleteWorker, getWorkerOrders } = require('../controllers/workerController');

workerRouter.route('/').get(protect, getWorkers).post(protect, createWorker);
workerRouter.route('/:id').put(protect, updateWorker).delete(protect, deleteWorker);
workerRouter.get('/:id/orders', protect, getWorkerOrders);

// Dashboard
const dashRouter = express.Router();
const { getDashboardStats } = require('../controllers/dashboardController');
dashRouter.get('/stats', protect, getDashboardStats);

module.exports = { productRouter, designRouter, workerRouter, dashRouter };

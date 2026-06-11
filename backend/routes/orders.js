const express = require('express');
const router = express.Router();
const { getOrders, getOrder, createOrder, updateOrder, updateOrderStatus, deleteOrder, trackOrder } = require('../controllers/orderController');
const { generateInvoice } = require('../controllers/invoiceController');
const { protect } = require('../middleware/auth');

// Public routes (no auth)
router.get('/track/:orderId', trackOrder);
router.get('/invoice/:orderId', generateInvoice);

// Protected routes
router.use(protect);
router.route('/').get(getOrders).post(createOrder);
router.route('/:id').get(getOrder).put(updateOrder).delete(deleteOrder);
router.put('/:id/status', updateOrderStatus);

module.exports = router;

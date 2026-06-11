const express = require('express');
const router = express.Router();
const { getCustomers, getCustomer, createCustomer, updateCustomer, deleteCustomer } = require('../controllers/customerController');
const { getMeasurements, createMeasurement, updateMeasurement, deleteMeasurement } = require('../controllers/measurementController');
const { protect } = require('../middleware/auth');

router.use(protect);
router.route('/').get(getCustomers).post(createCustomer);
router.route('/:id').get(getCustomer).put(updateCustomer).delete(deleteCustomer);
router.route('/:customerId/measurements').get(getMeasurements).post(createMeasurement);
router.route('/measurements/:id').put(updateMeasurement).delete(deleteMeasurement);

module.exports = router;

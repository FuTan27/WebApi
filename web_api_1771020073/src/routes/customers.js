const express = require('express');
const router = express.Router();
const {
    getAllCustomers,
    getCustomerById,
    updateCustomer,
    getCustomerReservations
} = require('../controllers/customerController');
const { auth, adminAuth } = require('../middleware/auth');

// GET /api/customers - Admin only
router.get('/', auth, adminAuth, getAllCustomers);

// GET /api/customers/:id
router.get('/:id', auth, getCustomerById);

// PUT /api/customers/:id
router.put('/:id', auth, updateCustomer);

// GET /api/customers/:id/reservations
router.get('/:id/reservations', auth, getCustomerReservations);

module.exports = router;

const express = require('express');
const router = express.Router();
const {
    createReservation,
    getReservationById,
    addItemToReservation,
    confirmReservation,
    payReservation,
    cancelReservation
} = require('../controllers/reservationController');
const { auth, adminAuth } = require('../middleware/auth');

// POST /api/reservations - Đặt bàn
router.post('/', auth, createReservation);

// GET /api/reservations/:id - Lấy theo ID
router.get('/:id', auth, getReservationById);

// POST /api/reservations/:id/items - Thêm món
router.post('/:id/items', auth, addItemToReservation);

// PUT /api/reservations/:id/confirm - Xác nhận (Admin only)
router.put('/:id/confirm', auth, adminAuth, confirmReservation);

// POST /api/reservations/:id/pay - Thanh toán
router.post('/:id/pay', auth, payReservation);

// DELETE /api/reservations/:id - Hủy
router.delete('/:id', auth, cancelReservation);

module.exports = router;

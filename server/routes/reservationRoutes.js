const express = require('express');
const router = express.Router();
const {
  createReservation,
  getMyReservations,
  cancelReservation,
  getAllReservations,
  updateReservation,
  adminCancelReservation,
} = require('../controllers/reservationController');
const { protect, authorize } = require('../middleware/auth');

// Customer routes
router.post('/', protect, createReservation);
router.get('/my', protect, getMyReservations);
router.patch('/:id/cancel', protect, cancelReservation);

// Admin-only routes
router.get('/', protect, authorize('admin'), getAllReservations);
router.patch('/:id', protect, authorize('admin'), updateReservation);
router.patch('/:id/admin-cancel', protect, authorize('admin'), adminCancelReservation);

module.exports = router;
const Reservation = require('../models/Reservation');
const Table = require('../models/Table');

// POST /api/reservations — customer creates a reservation
const createReservation = async (req, res) => {
  try {
    const { tableId, date, timeSlot, guests } = req.body;

    if (!tableId || !date || !timeSlot || !guests) {
      return res.status(400).json({ message: 'tableId, date, timeSlot, and guests are required' });
    }

    // 1. Check the table exists
    const table = await Table.findById(tableId);
    if (!table) {
      return res.status(404).json({ message: 'Table not found' });
    }

    // 2. Check capacity
    if (guests > table.capacity) {
      return res.status(400).json({
        message: `Table ${table.tableNumber} only seats ${table.capacity} guests, but ${guests} were requested`,
      });
    }

    // 3. Check for a conflicting reservation (same table, date, time slot, still confirmed)
    const conflict = await Reservation.findOne({
      table: tableId,
      date,
      timeSlot,
      status: 'confirmed',
    });

    if (conflict) {
      return res.status(409).json({
        message: `Table ${table.tableNumber} is already booked for ${date} at ${timeSlot}`,
      });
    }

    // 4. No conflicts — create the reservation
    const reservation = await Reservation.create({
      user: req.user.id,
      table: tableId,
      date,
      timeSlot,
      guests,
    });

    res.status(201).json(reservation);
  } catch (err) {
    res.status(500).json({ message: 'Error creating reservation', error: err.message });
  }
};

// GET /api/reservations/my — customer views their own reservations
const getMyReservations = async (req, res) => {
  try {
    const reservations = await Reservation.find({ user: req.user.id })
      .populate('table', 'tableNumber capacity')
      .sort({ date: 1 });
    res.status(200).json(reservations);
  } catch (err) {
    res.status(500).json({ message: 'Error fetching reservations', error: err.message });
  }
};

// PATCH /api/reservations/:id/cancel — customer cancels their own reservation
const cancelReservation = async (req, res) => {
  try {
    const reservation = await Reservation.findById(req.params.id);

    if (!reservation) {
      return res.status(404).json({ message: 'Reservation not found' });
    }

    // Ensure the customer can only cancel their OWN reservation
    if (reservation.user.toString() !== req.user.id) {
      return res.status(403).json({ message: 'You can only cancel your own reservations' });
    }

    reservation.status = 'cancelled';
    await reservation.save();

    res.status(200).json({ message: 'Reservation cancelled', reservation });
  } catch (err) {
    res.status(500).json({ message: 'Error cancelling reservation', error: err.message });
  }
};

// GET /api/reservations — admin views ALL reservations (optionally filtered by date)
const getAllReservations = async (req, res) => {
  try {
    const { date } = req.query; // optional ?date=2026-07-10
    const filter = date ? { date } : {};

    const reservations = await Reservation.find(filter)
      .populate('user', 'name email')
      .populate('table', 'tableNumber capacity')
      .sort({ date: 1 });

    res.status(200).json(reservations);
  } catch (err) {
    res.status(500).json({ message: 'Error fetching reservations', error: err.message });
  }
};

// PATCH /api/reservations/:id — admin updates any reservation (date, timeSlot, guests, status)
const updateReservation = async (req, res) => {
  try {
    const reservation = await Reservation.findById(req.params.id);
    if (!reservation) {
      return res.status(404).json({ message: 'Reservation not found' });
    }

    const { date, timeSlot, guests, status, table: newTableId } = req.body;

    // If admin is changing date/time/table, re-check for conflicts (excluding this reservation itself)
    if (date || timeSlot || newTableId) {
      const checkTable = newTableId || reservation.table;
      const checkDate = date || reservation.date;
      const checkTimeSlot = timeSlot || reservation.timeSlot;

      const conflict = await Reservation.findOne({
        _id: { $ne: reservation._id }, // exclude the reservation we're currently editing
        table: checkTable,
        date: checkDate,
        timeSlot: checkTimeSlot,
        status: 'confirmed',
      });

      if (conflict) {
        return res.status(409).json({ message: 'This change conflicts with an existing reservation' });
      }
    }

    if (date) reservation.date = date;
    if (timeSlot) reservation.timeSlot = timeSlot;
    if (guests) reservation.guests = guests;
    if (status) reservation.status = status;
    if (newTableId) reservation.table = newTableId;

    await reservation.save();
    res.status(200).json(reservation);
  } catch (err) {
    res.status(500).json({ message: 'Error updating reservation', error: err.message });
  }
};

// PATCH /api/reservations/:id/admin-cancel — admin cancels ANY reservation (no ownership check)
const adminCancelReservation = async (req, res) => {
  try {
    const reservation = await Reservation.findById(req.params.id);
    if (!reservation) {
      return res.status(404).json({ message: 'Reservation not found' });
    }

    reservation.status = 'cancelled';
    await reservation.save();

    res.status(200).json({ message: 'Reservation cancelled by admin', reservation });
  } catch (err) {
    res.status(500).json({ message: 'Error cancelling reservation', error: err.message });
  }
};

module.exports = {
  createReservation,
  getMyReservations,
  cancelReservation,
  getAllReservations,
  updateReservation,
  adminCancelReservation,
};

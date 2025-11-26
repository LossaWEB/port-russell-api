// controllers/reservation.controller.js
const Reservation = require('../models/Reservation');
const Catway = require('../models/Catway');

/**
 * GET /catways/:id/reservations
 */
exports.getReservationsForCatway = async (req, res) => {
  try {
    const catwayNumber = Number(req.params.id);

    const catway = await Catway.findOne({ catwayNumber });
    if (!catway) {
      return res.status(404).json({ message: 'Catway not found' });
    }

    const reservations = await Reservation.find({ catwayNumber }).sort({ startDate: 1 });
    res.json(reservations);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching reservations', error: error.message });
  }
};

/**
 * GET /catways/:id/reservations/:idReservation
 */
exports.getReservationById = async (req, res) => {
  try {
    const catwayNumber = Number(req.params.id);
    const idReservation = req.params.idReservation;

    const reservation = await Reservation.findOne({ _id: idReservation, catwayNumber });

    if (!reservation) {
      return res.status(404).json({ message: 'Reservation not found' });
    }

    res.json(reservation);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching reservation', error: error.message });
  }
};

/**
 * POST /catways/:id/reservations
 */
exports.createReservation = async (req, res) => {
  try {
    const catwayNumber = Number(req.params.id);
    const { clientName, boatName, startDate, endDate } = req.body;

    const catway = await Catway.findOne({ catwayNumber });
    if (!catway) {
      return res.status(404).json({ message: 'Catway not found' });
    }

    if (!clientName || !boatName || !startDate || !endDate) {
      return res.status(400).json({ message: 'Missing required fields' });
    }

    const reservation = new Reservation({
      catwayNumber,
      clientName,
      boatName,
      startDate,
      endDate,
    });

    const saved = await reservation.save();
    res.status(201).json(saved);
  } catch (error) {
    res.status(500).json({ message: 'Error creating reservation', error: error.message });
  }
};

/**
 * PUT /catways/:id/reservations/:idReservation
 */
exports.updateReservation = async (req, res) => {
  try {
    const catwayNumber = Number(req.params.id);
    const idReservation = req.params.idReservation;
    const { clientName, boatName, startDate, endDate } = req.body;

    const reservation = await Reservation.findOne({ _id: idReservation, catwayNumber });
    if (!reservation) {
      return res.status(404).json({ message: 'Reservation not found' });
    }

    if (clientName) reservation.clientName = clientName;
    if (boatName) reservation.boatName = boatName;
    if (startDate) reservation.startDate = startDate;
    if (endDate) reservation.endDate = endDate;

    const updated = await reservation.save();
    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: 'Error updating reservation', error: error.message });
  }
};

/**
 * DELETE /catways/:id/reservations/:idReservation
 */
exports.deleteReservation = async (req, res) => {
  try {
    const catwayNumber = Number(req.params.id);
    const idReservation = req.params.idReservation;

    const deleted = await Reservation.findOneAndDelete({ _id: idReservation, catwayNumber });
    if (!deleted) {
      return res.status(404).json({ message: 'Reservation not found' });
    }

    res.json({ message: 'Reservation deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting reservation', error: error.message });
  }
};

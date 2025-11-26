// routes/reservation.routes.js
const express = require('express');
const router = express.Router();
const reservationController = require('../controllers/reservation.controller');
const { requireAuth } = require('../middlewares/auth.middleware');

// CRUD Reservations par catway
router.get(
  '/catways/:id/reservations',
  requireAuth,
  reservationController.getReservationsForCatway
);

router.get(
  '/catways/:id/reservations/:idReservation',
  requireAuth,
  reservationController.getReservationById
);

router.post(
  '/catways/:id/reservations',
  requireAuth,
  reservationController.createReservation
);

router.put(
  '/catways/:id/reservations/:idReservation',
  requireAuth,
  reservationController.updateReservation
);

router.delete(
  '/catways/:id/reservations/:idReservation',
  requireAuth,
  reservationController.deleteReservation
);

module.exports = router;

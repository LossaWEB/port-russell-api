// routes/catway.routes.js
const express = require('express');
const router = express.Router();
const catwayController = require('../controllers/catway.controller');
const { requireAuth } = require('../middlewares/auth.middleware');

// CRUD Catways
router.get('/catways', requireAuth, catwayController.getAllCatways);
router.get('/catways/:id', requireAuth, catwayController.getCatwayById);
router.post('/catways', requireAuth, catwayController.createCatway);
router.put('/catways/:id', requireAuth, catwayController.updateCatway);
router.delete('/catways/:id', requireAuth, catwayController.deleteCatway);

module.exports = router;

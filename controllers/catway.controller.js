// controllers/catway.controller.js
const Catway = require('../models/Catway');

/**
 * GET /catways
 */
exports.getAllCatways = async (req, res) => {
  try {
    const catways = await Catway.find().sort({ catwayNumber: 1 });
    res.json(catways);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching catways', error: error.message });
  }
};

/**
 * GET /catways/:id
 */
exports.getCatwayById = async (req, res) => {
  try {
    const id = Number(req.params.id);
    const catway = await Catway.findOne({ catwayNumber: id });

    if (!catway) {
      return res.status(404).json({ message: 'Catway not found' });
    }

    res.json(catway);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching catway', error: error.message });
  }
};

/**
 * POST /catways
 */
exports.createCatway = async (req, res) => {
  try {
    const { catwayNumber, catwayType, catwayState } = req.body;

    if (!catwayNumber || !catwayType || !catwayState) {
      return res.status(400).json({ message: 'Missing required fields' });
    }

    const existing = await Catway.findOne({ catwayNumber });
    if (existing) {
      return res.status(409).json({ message: 'Catway number already exists' });
    }

    const catway = new Catway({ catwayNumber, catwayType, catwayState });
    const saved = await catway.save();
    res.status(201).json(saved);
  } catch (error) {
    res.status(500).json({ message: 'Error creating catway', error: error.message });
  }
};

/**
 * PUT /catways/:id
 */
exports.updateCatway = async (req, res) => {
  try {
    const id = Number(req.params.id);
    const { catwayType, catwayState } = req.body;

    const catway = await Catway.findOne({ catwayNumber: id });
    if (!catway) {
      return res.status(404).json({ message: 'Catway not found' });
    }

    // On NE MODIFIE PAS le numéro de catway
    if (catwayType) catway.catwayType = catwayType;
    if (catwayState) catway.catwayState = catwayState;

    const updated = await catway.save();
    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: 'Error updating catway', error: error.message });
  }
};

/**
 * DELETE /catways/:id
 */
exports.deleteCatway = async (req, res) => {
  try {
    const id = Number(req.params.id);
    const deleted = await Catway.findOneAndDelete({ catwayNumber: id });

    if (!deleted) {
      return res.status(404).json({ message: 'Catway not found' });
    }

    res.json({ message: 'Catway deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting catway', error: error.message });
  }
};

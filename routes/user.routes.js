// routes/user.routes.js
const express = require('express');
const router = express.Router();
const userController = require('../controllers/user.controller');
const { requireAuth } = require('../middlewares/auth.middleware');

// Récupérer tous les utilisateurs (protégé)
router.get('/users', requireAuth, userController.getAllUsers);

// Récupérer un utilisateur par email (protégé)
router.get('/users/:email', requireAuth, userController.getUserByEmail);

// Créer un utilisateur (NON protégé pour permettre la création du premier compte)
router.post('/users', userController.createUser);

// Mettre à jour un utilisateur (protégé)
router.put('/users/:email', requireAuth, userController.updateUser);

// Supprimer un utilisateur (protégé)
router.delete('/users/:email', requireAuth, userController.deleteUser);

module.exports = router;

const express = require('express');
const router = express.Router();
const paiementController = require('../controllers/paiementController');
const authMiddleware  = require('../middlewares/authMiddleware');

// Créer un paiement pour une réservation
router.post('/', authMiddleware, paiementController.createPaiement);

// Récupérer tous les paiements de l’utilisateur connecté
router.get('/me', authMiddleware, paiementController.getMyPaiements);

// Récupérer un paiement par ID
router.get('/:id', authMiddleware, paiementController.getPaiementById);

// Récupérer tous les paiements pour une compagnie
router.get("/compagnie/:id", authMiddleware, paiementController.getPaiementsByCompagnie);

module.exports = router;

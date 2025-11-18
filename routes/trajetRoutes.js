const express = require('express');
const router = express.Router();
const trajetController = require('../controllers/trajetController');
const authMiddleware = require('../middlewares/authMiddleware'); // ✅

router.post('/', authMiddleware, trajetController.createTrajet);          // Créer un trajet
router.get('/', trajetController.getAllTrajets);                          // Récupérer tous les trajets (public)
router.get('/:id', trajetController.getTrajetById);                       // Récupérer un trajet par ID (public)
router.put('/:id', authMiddleware, trajetController.updateTrajet);        // Mettre à jour un trajet
router.delete('/:id', authMiddleware, trajetController.deleteTrajet);     // Supprimer un trajet
router.get('/compagnie/:compagnieId', authMiddleware, trajetController.getTrajetsByCompagnie); // Récupérer trajets par compagnie

module.exports = router;

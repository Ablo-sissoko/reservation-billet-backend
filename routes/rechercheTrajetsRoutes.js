const express = require('express');
const router = express.Router();
const rechercheTrajetsController = require('../controllers/rechercheTrajetsController');

// Cette route est publique, pas besoin d'authMiddleware
router.get('/', rechercheTrajetsController.rechercherTrajets);

module.exports = router;
  
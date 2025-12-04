const express = require('express');
const router = express.Router();
const dashboardController = require('../controllers/dashboardController');
const authMiddleware = require('../middlewares/authMiddleware');

// Route pour les statistiques du dashboard
router.get('/compagnie/:compagnieId', authMiddleware, dashboardController.getDashboardStats);

module.exports = router;
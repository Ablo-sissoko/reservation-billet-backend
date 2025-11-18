// routes/dashboardRoutes.js
const express = require('express');
const router = express.Router();
const dashboardSuperAdminController = require('../controllers/dashboardSuperAdminController');
const authMiddleware = require('../middlewares/authMiddleware');

// Route pour le dashboard Super Admin
router.get('/',  dashboardSuperAdminController.getDashboardData);
router.get('/superadmin/export', authMiddleware, dashboardSuperAdminController.getExportData);

module.exports = router;
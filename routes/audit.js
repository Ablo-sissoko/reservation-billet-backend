const express = require("express");
const router = express.Router();
const auditController = require("../controllers/auditController");

// Admin → voir les logs
router.get("/logs", auditController.getAuditLogs);

module.exports = router;

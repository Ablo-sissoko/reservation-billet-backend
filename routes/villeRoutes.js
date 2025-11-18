const express = require("express");
const router = express.Router();
const villeController = require("../controllers/villeController");

// GET /api/villes
router.get("/", villeController.getAllVilles);

module.exports = router;

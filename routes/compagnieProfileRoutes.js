// routes/compagnies.js
const express = require("express");
const router = express.Router();
const  compagnieProfileController = require("../controllers/compagnieProfileController");

// GET /api/compagnies/:id/profile
router.get("/:id/profile", compagnieProfileController.getCompagnieProfile);

module.exports = router;

// routes/avis.js
const express = require("express");
const router = express.Router();
const avisController = require("../controllers/avisController");

// POST /api/avis
router.post("/", avisController.createAvis);

// GET /api/avis/compagnie/:compagnie_id
router.get("/compagnie/:compagnie_id", avisController.getAvisByCompagnie);

router.get("/", avisController.getAllAvis); // Tous les avis

router.delete("/:id", avisController.deleteAvis); // Supprimer un avis

module.exports = router;
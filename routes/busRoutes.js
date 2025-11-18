const express = require("express");
const router = express.Router();
const busController = require("../controllers/busController");
const authMiddleware = require("../middlewares/authMiddleware");

// Routes protégées
router.post("/", authMiddleware, busController.createBus);
router.put("/:id", authMiddleware, busController.updateBus);
router.delete("/:id", authMiddleware, busController.deleteBus);

// Routes publiques
router.get("/", busController.getAllBuses);
router.get("/:id", busController.getBusById);
router.get("/compagnie/:compagnie_id", busController.getBusesByCompagnie);

module.exports = router;


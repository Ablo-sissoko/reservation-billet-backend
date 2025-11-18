// routes/reservation.js
const express = require("express");
const router = express.Router();
const reservationController = require("../controllers/reservationController");

const { auditLog } = require("../middlewares/auditLogger");
router.post(
  "/reserver-et-payer",
  auditLog("Création réservation + paiement"),
  reservationController.reserverEtPayer
);
module.exports = router;


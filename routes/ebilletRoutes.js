const express = require("express");
const router = express.Router();
const ebilletController = require("../controllers/ebilletController");
const authMiddleware = require("../middlewares/authMiddleware");

router.get("/user/:userId", ebilletController.getEbilletsByUser);
router.get("/", ebilletController.getAllEbillets);

// 🧾 Récupérer tous les e-billets
router.get("/", ebilletController.getAllEbillets);

// 🧾 Récupérer les e-billets d’une compagnie
router.get("/compagnie/:compagnieId", authMiddleware,ebilletController.getEbilletsByCompagnie);



module.exports = router;

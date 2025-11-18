const express = require("express");
const router = express.Router();
const posteController = require("../controllers/posteController");
const authMiddleware = require("../middlewares/authMiddleware");


// CRUD Postes

router.get("/", posteController.getAllPostes);
router.get("/:id", posteController.getPosteById);


router.post("/", authMiddleware, posteController.createPoste);
router.put("/:id", authMiddleware, posteController.updatePoste);
router.delete("/:id", authMiddleware, posteController.deletePoste);

// 🆕 Nouveau endpoint
router.get("/compagnie/:compagnie_id", posteController.getPostesByCompagnie);





module.exports = router;

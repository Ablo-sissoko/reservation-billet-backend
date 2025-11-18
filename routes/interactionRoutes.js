const express = require("express");
const router = express.Router();
const { body, param } = require("express-validator");
const interactionController = require("../controllers/interactionController");

// ✅ Like / Dislike d’un poste
router.post(
  "/:poste_id/like",
  [
    param("poste_id").isInt({ gt: 0 }).withMessage("ID du poste invalide"),
    body("user_id").isInt({ gt: 0 }).withMessage("ID utilisateur invalide"),
    body("type")
      .isIn(["like", "dislike"])
      .withMessage("Type doit être 'like' ou 'dislike'"),
  ],
  interactionController.toggleLike
);

// ✅ Ajouter un commentaire
router.post(
  "/:poste_id/commentaires",
  [
    param("poste_id").isInt({ gt: 0 }).withMessage("ID du poste invalide"),
    body("user_id").isInt({ gt: 0 }).withMessage("ID utilisateur invalide"),
    body("contenu").isString().notEmpty().withMessage("Contenu requis"),
  ],
  interactionController.addComment
);

// ✅ Récupérer les commentaires d’un poste
router.get(
  "/:poste_id/commentaires",
  [param("poste_id").isInt({ gt: 0 }).withMessage("ID du poste invalide")],
  interactionController.getCommentairesByPoste
);

module.exports = router;

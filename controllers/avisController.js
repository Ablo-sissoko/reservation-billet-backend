// controllers/avisController.js
const { Avis, Compagnie, User } = require("../models");


module.exports = {
  // 🔹 1. Récupérer tous les avis
  async getAllAvis(req, res) {
    try {
      const avis = await Avis.findAll({
        include: [
          { model: Compagnie, attributes: ["id", "nom", "logo_url"] },
          { model: User, attributes: ["id", "nom", "prenom"] },
        ],
        order: [["createdAt", "DESC"]],
      });

      return res.status(200).json({
        message: "Liste des avis récupérée ✅",
        avis,
      });
    } catch (error) {
      console.error("Erreur getAllAvis:", error);
      return res
        .status(500)
        .json({ message: "Erreur serveur", error: error.message });
    }
  },

  // 🔹 2. Récupérer les avis d’une compagnie donnée
  async getAvisByCompagnie(req, res) {
    try {
      const { compagnie_id } = req.params;

      const avis = await Avis.findAll({
        where: { compagnie_id },
        include: [{ model: User, attributes: ["id", "nom", "prenom"], required: false }],
        
        order: [["createdAt", "DESC"]],
      });

      if (!avis.length) {
        return res
          .status(404)
          .json({ message: "Aucun avis trouvé pour cette compagnie" });
      }

      // Calcul de la moyenne des notes
      const moyenne =
        avis.reduce((sum, a) => sum + a.note, 0) / avis.length;

      return res.status(200).json({
        message: "Avis compagnie récupérés ✅",
        compagnie_id,
        moyenne: moyenne.toFixed(1),
        total_avis: avis.length,
        avis,
      });
    } catch (error) {
      console.error("Erreur getAvisByCompagnie:", error);
      return res
        .status(500)
        .json({ message: "Erreur serveur", error: error.message });
    }
  },

  // 🔹 3. Ajouter un nouvel avis
  async createAvis(req, res) {
    try {
      const { note, commentaire, user_id, compagnie_id } = req.body;

      if (!note || !user_id || !compagnie_id) {
        return res
          .status(400)
          .json({ message: "Champs obligatoires manquants" });
      }

      const avis = await Avis.create({
        note,
        commentaire,
        user_id,
        compagnie_id,
      });

      return res
        .status(201)
        .json({ message: "Avis ajouté avec succès ✅", avis });
    } catch (error) {
      console.error("Erreur createAvis:", error);
      return res
        .status(500)
        .json({ message: "Erreur serveur", error: error.message });
    }
  },

  // 🔹 4. Supprimer un avis
  async deleteAvis(req, res) {
    try {
      const { id } = req.params;

      const avis = await Avis.findByPk(id);
      if (!avis) {
        return res.status(404).json({ message: "Avis introuvable" });
      }

      await avis.destroy();
      return res
        .status(200)
        .json({ message: "Avis supprimé avec succès 🗑️" });
    } catch (error) {
      console.error("Erreur deleteAvis:", error);
      return res
        .status(500)
        .json({ message: "Erreur serveur", error: error.message });
    }
  },
};

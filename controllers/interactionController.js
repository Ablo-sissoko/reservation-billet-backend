const { Poste, Like, User, Commentaire } = require("../models");
const { validationResult } = require("express-validator");

/**
 * ✅ Like / Dislike d’un poste
 */
exports.toggleLike = async (req, res) => {
  try {
    const { poste_id } = req.params;
    const { user_id, type } = req.body;

    const [poste, user] = await Promise.all([
      Poste.findByPk(poste_id),
      User.findByPk(user_id),
    ]);

    if (!poste) return res.status(404).json({ message: "Poste introuvable" });
    if (!user) return res.status(404).json({ message: "Utilisateur introuvable" });

    const existing = await Like.findOne({ where: { user_id, poste_id } });

    let message = "";
    let currentType = null;

    if (existing) {
      if (existing.type === type) {
        await existing.destroy();
        message = `${type} retiré`;
        currentType = null;
      } else {
        await existing.update({ type });
        message = `Changé en ${type}`;
        currentType = type;
      }
    } else {
      await Like.create({ user_id, poste_id, type });
      message = `${type} ajouté`;
      currentType = type;
    }

    const [likesCount, dislikesCount] = await Promise.all([
      Like.count({ where: { poste_id, type: "like" } }),
      Like.count({ where: { poste_id, type: "dislike" } }),
    ]);

    return res.status(200).json({
      message,
      poste_id,
      likesCount,
      dislikesCount,
      currentType,
    });
  } catch (error) {
    console.error("Erreur toggleLike:", error);
    res.status(500).json({ message: "Erreur serveur", error: error.message });
  }
};

/**
 * ✅ Ajouter un commentaire
 */
exports.addComment = async (req, res) => {
  try {
    const { poste_id } = req.params;
    const { user_id, contenu } = req.body;

    if (!user_id || !contenu) {
      return res.status(400).json({ message: "Champs manquants" });
    }

    const [poste, user] = await Promise.all([
      Poste.findByPk(poste_id),
      User.findByPk(user_id),
    ]);

    if (!poste) return res.status(404).json({ message: "Poste introuvable" });
    if (!user) return res.status(404).json({ message: "Utilisateur introuvable" });

    const newComment = await Commentaire.create({
      user_id,
      poste_id,
      contenu,
    });

    const totalComments = await Commentaire.count({ where: { poste_id } });

    return res.status(201).json({
      message: "Commentaire ajouté avec succès",
      commentaire: newComment,
      totalComments,
    });
  } catch (error) {
    console.error("Erreur ajout commentaire:", error);
    res.status(500).json({ message: "Erreur serveur", error: error.message });
  }
};

/**
 * ✅ Récupérer tous les commentaires d’un poste
 */
exports.getCommentairesByPoste = async (req, res) => {
  try {
    const { poste_id } = req.params;

    const commentaires = await Commentaire.findAll({
      where: { poste_id },
      include: [
        {
          model: User,
          attributes: ["id", "nom", "email"],
        },
      ],
      order: [["createdAt", "DESC"]],
    });

    return res.status(200).json(commentaires);
  } catch (error) {
    console.error("Erreur récupération commentaires:", error);
    res.status(500).json({ message: "Erreur serveur", error: error.message });
  }
};

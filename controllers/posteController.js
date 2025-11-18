// controllers/posteController.js
const { Poste, Compagnie, Like, Commentaire } = require("../models");
const multer = require("multer");
const path = require("path");
const fs = require("fs");

// ✅ S'assurer que le dossier d'upload existe
const uploadDir = path.join(__dirname, "../uploads/postes");
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// ⚙️ Configuration de multer
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, uploadDir);
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(null, "poste-" + uniqueSuffix + path.extname(file.originalname));
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith("image/")) cb(null, true);
    else cb(new Error("Seules les images sont autorisées"), false);
  },
});

// ✅ Créer un poste
exports.createPoste = async (req, res) => {
  upload.single("image")(req, res, async (err) => {
    try {
      if (err) return res.status(400).json({ message: err.message });

      const { compagnie_id, titre, description } = req.body;

      if (!compagnie_id || !titre || !description) {
        return res.status(400).json({
          message: "Compagnie ID, titre et description sont obligatoires",
        });
      }

      const compagnie = await Compagnie.findByPk(compagnie_id);
      if (!compagnie)
        return res.status(404).json({ message: "Compagnie introuvable" });

      const image = req.file ? `/uploads/postes/${req.file.filename}` : null;

      const poste = await Poste.create({
        compagnie_id,
        titre,
        description,
        image,
      });

      res.status(201).json({ message: "Poste créé ✅", poste });
    } catch (error) {
      console.error("Erreur createPoste:", error);
      res.status(500).json({ message: "Erreur serveur", error: error.message });
    }
  });
};

// ✅ Mettre à jour un poste
exports.updatePoste = async (req, res) => {
  upload.single("image")(req, res, async (err) => {
    try {
      if (err) return res.status(400).json({ message: err.message });

      const { titre, description } = req.body;
      const poste = await Poste.findByPk(req.params.id);

      if (!poste)
        return res.status(404).json({ message: "Poste introuvable" });

      const image = req.file ? `/uploads/postes/${req.file.filename}` : poste.image;

      await poste.update({ titre, description, image });
      res.json({ message: "Poste mis à jour ✅", poste });
    } catch (error) {
      console.error("Erreur updatePoste:", error);
      res.status(500).json({ message: "Erreur serveur", error: error.message });
    }
  });
};

// ✅ Récupérer tous les postes
exports.getAllPostes = async (req, res) => {
  try {
    const postes = await Poste.findAll({
      include: [{ model: Compagnie, attributes: ["id", "nom", 'logo_url'] }],
      order: [["createdAt", "DESC"]],
    });

    const postesWithCounts = await Promise.all(
      postes.map(async (poste) => {
        const [likes, dislikes, commentairesCount] = await Promise.all([
          Like.count({ where: { poste_id: poste.id, type: "like" } }),
          Like.count({ where: { poste_id: poste.id, type: "dislike" } }),
          Commentaire.count({ where: { poste_id: poste.id } }),
        ]);
        return { ...poste.toJSON(), likes, dislikes, commentairesCount };
      })
    );

    res.json(postesWithCounts);
  } catch (error) {
    console.error("Erreur getAllPostes:", error);
    res.status(500).json({ message: "Erreur serveur", error: error.message });
  }
};

// ✅ Récupérer un poste par ID
exports.getPosteById = async (req, res) => {
  try {
    const poste = await Poste.findByPk(req.params.id, {
      include: [{ model: Compagnie, attributes: ["id", "nom", "logo_url"] }],
    });
    if (!poste)
      return res.status(404).json({ message: "Poste introuvable" });

    res.json(poste);
  } catch (error) {
    console.error("Erreur getPosteById:", error);
    res.status(500).json({ message: "Erreur serveur", error: error.message });
  }
};

// ✅ Supprimer un poste
exports.deletePoste = async (req, res) => {
  try {
    const poste = await Poste.findByPk(req.params.id);
    if (!poste)
      return res.status(404).json({ message: "Poste introuvable" });

    await poste.destroy();
    res.json({ message: "Poste supprimé ✅" });
  } catch (error) {
    console.error("Erreur deletePoste:", error);
    res.status(500).json({ message: "Erreur serveur", error: error.message });
  }
};

// ✅ Récupérer tous les postes d'une compagnie donnée
exports.getPostesByCompagnie = async (req, res) => {
  try {
    const { compagnie_id } = req.params;

    const compagnie = await Compagnie.findByPk(compagnie_id);
    if (!compagnie) {
      return res.status(404).json({ message: "Compagnie introuvable ❌" });
    }

    const postes = await Poste.findAll({
      where: { compagnie_id },
      include: [{ model: Compagnie, attributes: ["id", "nom", "logo_url"] }],
      order: [["createdAt", "DESC"]],
    });

    // Ajout des likes/dislikes/commentaires
    const postesWithCounts = await Promise.all(
      postes.map(async (poste) => {
        const [likes, dislikes, commentairesCount] = await Promise.all([
          Like.count({ where: { poste_id: poste.id, type: "like" } }),
          Like.count({ where: { poste_id: poste.id, type: "dislike" } }),
          Commentaire.count({ where: { poste_id: poste.id } }),
        ]);
        return { ...poste.toJSON(), likes, dislikes, commentairesCount };
      })
    );

    res.json(postesWithCounts);
  } catch (error) {
    console.error("Erreur getPostesByCompagnie:", error);
    res.status(500).json({ message: "Erreur serveur", error: error.message });
  }
};


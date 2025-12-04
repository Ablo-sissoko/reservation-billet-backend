const { User, Reservation, Ebillet, Trajet } = require('../models');

const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const path = require("path");
const fs = require("fs");


// ✅ Sécurité : JWT_SECRET doit être défini dans les variables d'environnement
const getJWTSecret = () => {
  const secret = process.env.JWT_SECRET;
  const isProduction = process.env.NODE_ENV === 'production';
  
  if (!secret) {
    if (isProduction) {
      throw new Error('JWT_SECRET doit être défini dans .env pour la production');
    }
    console.warn('⚠️  ATTENTION: JWT_SECRET non défini. Utilisation d\'un secret temporaire pour le développement.');
    console.warn('⚠️  Pour la production, définissez JWT_SECRET dans .env (min 32 caractères)');
    return 'temporary_dev_secret_change_in_production_min_32_chars';
  }
  
  if (secret.length < 32) {
    if (isProduction) {
      throw new Error('JWT_SECRET doit contenir au moins 32 caractères pour la production');
    }
    console.warn('⚠️  ATTENTION: JWT_SECRET trop court. Utilisez au moins 32 caractères en production.');
  }
  
  return secret;
};

const JWT_SECRET = getJWTSecret();
const JWT_EXPIRES_IN = '7d'; // durée de validité du token

module.exports = {
  // Inscription
  async register(req, res) {
    try {
      const { nom, prenom, telephone, email, mot_de_passe } = req.body;

      if (!nom || !prenom || !telephone || !mot_de_passe) {
        return res.status(400).json({ message: 'Nom, prénom, téléphone et mot de passe sont obligatoires.' });
      }

      // Vérifier si le téléphone ou email existe déjà
      const existUser = await User.findOne({ where: { telephone } });
      if (existUser) return res.status(400).json({ message: 'Utilisateur avec ce téléphone existe déjà.' });

      if (email) {
        const existEmail = await User.findOne({ where: { email } });
        if (existEmail) return res.status(400).json({ message: 'Utilisateur avec cet email existe déjà.' });
      }

      // Hacher le mot de passe
      const hashedPassword = await bcrypt.hash(mot_de_passe, 10);

      // Créer l'utilisateur
      const user = await User.create({ nom, prenom, telephone, email, mot_de_passe: hashedPassword });

      // Générer le token JWT
      const token = jwt.sign({ id: user.id, telephone: user.telephone }, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });

      return res.status(201).json({ message: 'Utilisateur créé avec succès', user, token });

    } catch (error) {
      console.error('Erreur register:', error);
      return res.status(500).json({ message: 'Erreur lors de l’inscription', error: error.message });
    }
  },
  // Login
  async login(req, res) {
    try {
      const { telephone, mot_de_passe } = req.body;

      if (!telephone || !mot_de_passe) return res.status(400).json({ message: 'Téléphone et mot de passe obligatoires.' });

      const user = await User.findOne({ where: { telephone } });
      if (!user) return res.status(404).json({ message: 'Utilisateur non trouvé.' });

      const userPassword = user.mot_de_passe;
      // ✅ Sécurité : Ne pas logger les mots de passe



      const isMatch = await bcrypt.compare(mot_de_passe, userPassword);
      if (!isMatch) return res.status(401).json({ message: 'Mot de passe incorrect.' });

      const token = jwt.sign({ id: user.id, telephone: user.telephone }, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });

      return res.status(200).json({ message: 'Connexion réussie', user, token });

    } catch (error) {
      console.error('Erreur login:', error);
      return res.status(500).json({ message: 'Erreur lors de la connexion', error: error.message });
    }
  },
  
// 🔹 Récupérer le profil de l’utilisateur connecté + stats trajets & tickets
async getProfile(req, res) {
  try {
    const user = await User.findByPk(req.user.id, {
      attributes: { exclude: ["mot_de_passe"] },
    });

    if (!user) {
      return res.status(404).json({ message: "Utilisateur non trouvé." });
    }

    // ✅ Compter les trajets réservés par cet utilisateur
    const totalTrajets = await Reservation.count({
      where: { user_id: user.id },
    });

    // ✅ Compter le nombre total d’e-billets liés à ses réservations
    const totalTickets = await Ebillet.count({
      include: [
        {
          model: Reservation,
          required: true,
          where: { user_id: user.id },
        },
      ],
    });

    return res.status(200).json({
      ...user.toJSON(),
      totalTrajets,
      totalTickets,
    });
  } catch (error) {
    console.error("Erreur getProfile:", error);
    return res.status(500).json({
      message: "Erreur lors de la récupération du profil",
      error: error.message,
    });
  }
},


  // Mettre à jour le profil utilisateur
 async updateProfile(req, res) {
    try {
      const { nom, prenom, telephone, email, adresse, profession } = req.body;

      const user = await User.findByPk(req.user.id);
      if (!user) return res.status(404).json({ message: "Utilisateur non trouvé" });

      let image_profile = user.image_profile;

      // ✅ Si une nouvelle image est envoyée
      if (req.file) {
        // Supprimer l'ancienne image si elle existe
        if (user.image_profile) {
          const oldPath = path.join(__dirname, "../", user.image_profile);
          if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath);
        }
        image_profile = `/uploads/users/${req.file.filename}`;
      }

      await user.update({
        nom: nom || user.nom,
        prenom: prenom || user.prenom,
        telephone: telephone || user.telephone,
        email: email || user.email,
        adresse: adresse || user.adresse,
        profession: profession || user.profession,
        image_profile,
      });

      return res.status(200).json({
        message: "Profil mis à jour avec succès",
        user,
      });

    } catch (error) {
      console.error("Erreur updateProfile:", error);
      return res.status(500).json({ message: "Erreur serveur", error: error.message });
    }
  },

  async getAllUsers(req, res) {
    try {
      const users = await User.findAll({ attributes: { exclude: ['mot_de_passe'] } });
      return res.status(200).json(users);
    } catch (error) {
      console.error('Erreur getAllUsers:', error);
      return res.status(500).json({ message: 'Erreur lors de la récupération des utilisateurs', error: error.message });
    }
  
  },
  // Récupérer un utilisateur par ID
async getUserById(req, res) {
  try {
    const user = await User.findByPk(req.params.id, { attributes: { exclude: ['mot_de_passe'] } });
    if (!user) return res.status(404).json({ message: "Utilisateur non trouvé" });

    return res.status(200).json(user);
  } catch (error) {
    console.error('Erreur getUserById:', error);
    return res.status(500).json({ message: 'Erreur serveur', error: error.message });
  }
},

// Mise à jour d’un utilisateur par l’admin (depuis le tableau React)
async updateUserByAdmin(req, res) {
  try {
    const { nom, prenom, telephone, email, adresse, profession, mot_de_passe } = req.body;
    const user = await User.findByPk(req.params.id);
    if (!user) return res.status(404).json({ message: "Utilisateur non trouvé" });

    const dataToUpdate = { nom, prenom, telephone, email, adresse, profession };

    // Si mot de passe fourni, on le hache
    if (mot_de_passe && mot_de_passe.trim() !== "") {
      const hashed = await bcrypt.hash(mot_de_passe, 10);
      dataToUpdate.mot_de_passe = hashed;
    }

    await user.update(dataToUpdate);

    return res.status(200).json({ message: "Utilisateur mis à jour avec succès", user });
  } catch (error) {
    console.error('Erreur updateUserByAdmin:', error);
    return res.status(500).json({ message: "Erreur lors de la mise à jour", error: error.message });
  }
},

// Supprimer un utilisateur
async deleteUser(req, res) {
  try {
    const user = await User.findByPk(req.params.id);
    if (!user) return res.status(404).json({ message: "Utilisateur non trouvé" });

    await user.destroy();
    return res.status(200).json({ message: "Utilisateur supprimé avec succès" });
  } catch (error) {
    console.error('Erreur deleteUser:', error);
    return res.status(500).json({ message: "Erreur lors de la suppression", error: error.message });
  }
},

// Changer le mot de passe
async changePassword(req, res) {
  try {
    const { currentPassword, newPassword } = req.body;
    const user = await User.findByPk(req.user.id);
    
    if (!user) {
      return res.status(404).json({ message: "Utilisateur non trouvé" });
    }

    // Vérifier le mot de passe actuel
    const isMatch = await bcrypt.compare(currentPassword, user.mot_de_passe);
    if (!isMatch) {
      return res.status(401).json({ message: "Mot de passe actuel incorrect" });
    }

    // Hacher le nouveau mot de passe
    const hashedPassword = await bcrypt.hash(newPassword, 10);
    
    // Mettre à jour
    await user.update({ mot_de_passe: hashedPassword });

    return res.status(200).json({ message: "Mot de passe mis à jour avec succès" });
  } catch (error) {
    console.error('Erreur changePassword:', error);
    return res.status(500).json({ message: "Erreur lors du changement de mot de passe", error: error.message });
  }
},

};



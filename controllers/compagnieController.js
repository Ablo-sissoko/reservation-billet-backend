const { Compagnie } = require('../models');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const fs = require('fs');
const path = require('path');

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

module.exports = {
  // ✅ Créer une nouvelle compagnie avec upload + hash du mot de passe + token
  async createCompagnie(req, res) {
    try {
      const {
        nom,
        adresse,
        telephone,
        email,
        password,
        conditions_embarquement,
        conditions_annulation,
        conditions_billet_rate
      } = req.body;

      // 🔸 Validation des champs
      if (!nom || !adresse || !telephone || !password) {
        return res.status(400).json({
          message: 'Nom, adresse, téléphone et mot de passe sont obligatoires.'
        });
      }

      // 🔸 Validation email
      if (email && !/^\S+@\S+\.\S+$/.test(email)) {
        return res.status(400).json({ message: 'Email invalide.' });
      }

      // 🔸 Vérifier si le téléphone existe déjà
      const exist = await Compagnie.findOne({ where: { telephone } });
      if (exist) {
        return res.status(400).json({ message: 'Téléphone déjà utilisé.' });
      }

      // 🔸 Hachage du mot de passe
      const hashedPassword = await bcrypt.hash(password, 10);

      // 🔸 Gestion du logo uploadé
      const logo_url = req.file
        ? `/uploads/compagnies/${req.file.filename}`
        : null;

      // 🔸 Création de la compagnie
      const nouvelleCompagnie = await Compagnie.create({
        nom,
        adresse,
        telephone,
        email,
        logo_url,
        password: hashedPassword,
        conditions_embarquement,
        conditions_annulation,
        conditions_billet_rate
      });

      // 🔸 Génération du token JWT
      const token = jwt.sign(
        {
          id: nouvelleCompagnie.id,
          telephone: nouvelleCompagnie.telephone,
          compagnie_id: nouvelleCompagnie.id
        },
        JWT_SECRET,
        { expiresIn: '7d' }
      );

      return res.status(201).json({
        message: "Compagnie créée avec succès",
        compagnie: {
          id: nouvelleCompagnie.id,
          nom: nouvelleCompagnie.nom,
          adresse: nouvelleCompagnie.adresse,
          telephone: nouvelleCompagnie.telephone,
          email: nouvelleCompagnie.email,
          logo_url: nouvelleCompagnie.logo_url,
          conditions_embarquement: nouvelleCompagnie.conditions_embarquement,
          conditions_annulation: nouvelleCompagnie.conditions_annulation,
          conditions_billet_rate: nouvelleCompagnie.conditions_billet_rate
        },
        token
      });
    } catch (error) {
      console.error("Erreur createCompagnie:", error);
      return res.status(500).json({
        message: 'Erreur lors de la création de la compagnie',
        error: error.message
      });
    }
  },

  // ✅ Connexion d'une compagnie
  async login(req, res) {
    try {
      const { telephone, password } = req.body;

      if (!telephone || !password) {
        return res.status(400).json({ message: 'Téléphone et mot de passe requis.' });
      }

      const compagnie = await Compagnie.findOne({ where: { telephone } });
      if (!compagnie) {
        return res.status(404).json({ message: 'Compte non trouvé' });
      }

      const isMatch = await bcrypt.compare(password, compagnie.password);
      if (!isMatch) {
        return res.status(401).json({ message: 'Mot de passe incorrect' });
      }

      const token = jwt.sign(
        {
          id: compagnie.id,
          telephone: compagnie.telephone,
          compagnie_id: compagnie.id
        },
        JWT_SECRET,
        { expiresIn: '7d' }
      );

      return res.status(200).json({
        message: 'Connexion réussie',
        compagnie: {
          id: compagnie.id,
          nom: compagnie.nom,
          telephone: compagnie.telephone,
          email: compagnie.email,
          logo_url: compagnie.logo_url
        },
        token
      });
    } catch (error) {
      console.error("Erreur login:", error);
      return res.status(500).json({
        message: 'Erreur lors de la connexion',
        error: error.message
      });
    }
  },

  // ✅ Récupérer toutes les compagnies
  async getAllCompagnies(req, res) {
    try {
      const compagnies = await Compagnie.findAll({
        attributes: { exclude: ["password"] }
      });
      return res.status(200).json(compagnies);
    } catch (error) {
      console.error(error);
      return res.status(500).json({
        message: 'Erreur lors de la récupération des compagnies',
        error
      });
    }
  },

  // ✅ Récupérer une compagnie par ID
  async getCompagnieById(req, res) {
    try {
      const { id } = req.params;
      const compagnie = await Compagnie.findByPk(id, {
        attributes: { exclude: ["password"] }
      });
      if (!compagnie) {
        return res.status(404).json({ message: 'Compagnie non trouvée' });
      }
      return res.status(200).json(compagnie);
    } catch (error) {
      console.error(error);
      return res.status(500).json({
        message: 'Erreur lors de la récupération de la compagnie',
        error
      });
    }
  },

  // ✅ Mise à jour avec gestion du logo + suppression ancien fichier
  async updateCompagnie(req, res) {
    try {
      const { id } = req.params;
      const {
        nom,
        adresse,
        telephone,
        email,
        password,
        conditions_embarquement,
        conditions_annulation,
        conditions_billet_rate
      } = req.body;

      const compagnie = await Compagnie.findByPk(id);
      if (!compagnie) {
        return res.status(404).json({ message: 'Compagnie non trouvée' });
      }

      // Dans updateCompagnie
      let logo_url = compagnie.logo_url;

      // 🔸 Si un nouveau logo est uploadé
      if (req.file) {
        // Supprimer l'ancien logo s'il existe
        if (compagnie.logo_url) {
          const oldPath = path.join(__dirname, '..', compagnie.logo_url);
          fs.unlink(oldPath, (err) => {
            if (err) console.warn("⚠️ Ancien logo non supprimé:", err.message);
          });
        }
        logo_url = `/uploads/compagnies/${req.file.filename}`;
      }
      // 🔸 Si on reçoit une chaîne vide pour supprimer le logo
      else if (req.body.logo_url === '') {
        if (compagnie.logo_url) {
          const oldPath = path.join(__dirname, '..', compagnie.logo_url);
          fs.unlink(oldPath, (err) => {
            if (err) console.warn("⚠️ Ancien logo non supprimé:", err.message);
          });
        }
        logo_url = null;
      }

      // 🔸 Hachage si un nouveau mot de passe est fourni
      const hashedPassword = password ? await bcrypt.hash(password, 10) : compagnie.password;

      await compagnie.update({
        nom,
        adresse,
        telephone,
        email,
        logo_url,
        password: hashedPassword,
        conditions_embarquement,
        conditions_annulation,
        conditions_billet_rate
      });

      return res.status(200).json({
        message: 'Compagnie mise à jour avec succès',
        compagnie
      });
    } catch (error) {
      console.error('Erreur updateCompagnie:', error);
      return res.status(500).json({
        message: 'Erreur lors de la mise à jour de la compagnie',
        error: error.message
      });
    }
  },

  // ✅ Suppression avec nettoyage du logo
  async deleteCompagnie(req, res) {
    try {
      const { id } = req.params;
      const compagnie = await Compagnie.findByPk(id);
      if (!compagnie) {
        return res.status(404).json({ message: 'Compagnie non trouvée' });
      }

      // Supprimer l'image associée si elle existe
      if (compagnie.logo_url) {
        const filePath = path.join(__dirname, '..', compagnie.logo_url);
        fs.unlink(filePath, (err) => {
          if (err) console.warn("⚠️ Impossible de supprimer le logo:", err.message);
        });
      }

      await compagnie.destroy();
      return res.status(200).json({ message: 'Compagnie supprimée avec succès' });
    } catch (error) {
      console.error(error);
      return res.status(500).json({
        message: 'Erreur lors de la suppression de la compagnie',
        error
      });
    }
  }
};

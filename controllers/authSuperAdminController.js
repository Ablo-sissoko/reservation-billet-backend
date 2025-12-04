// controllers/authSuperAdminController.js
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { User } = require("../models");

require("dotenv").config();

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

// 🧩 Inscription d’un super admin
exports.registerSuperAdmin = async (req, res) => {
  try {
    const { nom, prenom, telephone, email, adresse, profession, mot_de_passe } = req.body;

    // Vérifie si un super admin existe déjà
    const existingSuperAdmin = await User.findOne({ where: { role: "super_admin" } });
    if (existingSuperAdmin) {
      return res.status(400).json({ message: "Un super administrateur existe déjà." });
    }

    // Vérifie si l’email est déjà utilisé
    const existingUser = await User.findOne({ where: { email } });
    if (existingUser) {
      return res.status(400).json({ message: "Cet email est déjà utilisé." });
    }

    // Hash du mot de passe
    const hashedPassword = await bcrypt.hash(mot_de_passe, 10);

    // Création du super admin
    const newSuperAdmin = await User.create({
      nom,
      prenom,
      telephone,
      email,
      adresse,
      profession,
      mot_de_passe: hashedPassword,
      role: "super_admin",
    });

    res.status(201).json({
      message: "Super administrateur créé avec succès.",
      user: newSuperAdmin,
    });
  } catch (error) {
    console.error("Erreur registerSuperAdmin:", error);
    res.status(500).json({ message: "Erreur interne du serveur." });
  }
};

// 🔐 Connexion du super admin
exports.loginSuperAdmin = async (req, res) => {
  try {
    const { email, mot_de_passe } = req.body;

    // Recherche du super admin
    const user = await User.findOne({ where: { email, role: "super_admin" } });
    if (!user) {
      return res.status(401).json({ message: "Email ou mot de passe invalide." });
    }

    // Vérifie le mot de passe
    const isPasswordValid = await bcrypt.compare(mot_de_passe, user.mot_de_passe);
    if (!isPasswordValid) {
      return res.status(401).json({ message: "Email ou mot de passe invalide." });
    }

    // Génère un token JWT
    const token = jwt.sign(
      { id: user.id, role: user.role },
      JWT_SECRET,
      { expiresIn: "7d" }
    );

    res.json({
      message: "Connexion réussie.",
      token,
      user: {
        id: user.id,
        nom: user.nom,
        prenom: user.prenom,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    console.error("Erreur loginSuperAdmin:", error);
    res.status(500).json({ message: "Erreur interne du serveur." });
  }
};

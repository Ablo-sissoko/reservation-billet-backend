const express = require('express');
const router = express.Router();
const compagnieController = require('../controllers/compagnieController');
const authMiddleware = require('../middlewares/authMiddleware');
const upload = require("../config/multerConfig");

// ✅ Créer une compagnie (avec upload du logo)
router.post(
  '/',
  upload.compagnies.single('logo_url'),
  compagnieController.createCompagnie
);

// ✅ Connexion compagnie
router.post('/login', compagnieController.login);

// 🔹 Mot de passe oublié - COMPAGNIE
const authController = require('../controllers/authController');
router.post('/forgot-password', authController.forgotPasswordCompagnie);
router.post('/reset-password', authController.resetPasswordCompagnie);

// ✅ Récupérer toutes les compagnies (public)
router.get('/', compagnieController.getAllCompagnies);

// ✅ Récupérer une compagnie par ID (public)
router.get('/:id', compagnieController.getCompagnieById);

// ✅ Mettre à jour une compagnie (auth + upload)
router.put(
  '/:id',
  authMiddleware,
  upload.compagnies.single('logo_url'),
  compagnieController.updateCompagnie
);

// ✅ Supprimer une compagnie (auth)
router.delete('/:id', authMiddleware, compagnieController.deleteCompagnie);

module.exports = router;

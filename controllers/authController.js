/**
 * Contrôleur centralisé pour la gestion des mots de passe oubliés
 * Gère la réinitialisation de mot de passe pour tous les types d'utilisateurs
 */

const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { User, Compagnie } = require('../models');
const crypto = require('crypto');

// ✅ Sécurité : JWT_SECRET
const getJWTSecret = () => {
  const secret = process.env.JWT_SECRET;
  const isProduction = process.env.NODE_ENV === 'production';
  
  if (!secret) {
    if (isProduction) {
      throw new Error('JWT_SECRET doit être défini dans .env pour la production');
    }
    return 'temporary_dev_secret_change_in_production_min_32_chars';
  }
  
  if (secret.length < 32 && isProduction) {
    throw new Error('JWT_SECRET doit contenir au moins 32 caractères pour la production');
  }
  
  return secret;
};

const JWT_SECRET = getJWTSecret();

// ⏱️ Durée de validité du token de réinitialisation (1 heure)
const RESET_TOKEN_EXPIRY = 3600; // 1 heure en secondes

module.exports = {
  /**
   * 🔹 Demande de réinitialisation de mot de passe - CLIENT
   * POST /api/users/forgot-password
   */
  async forgotPasswordClient(req, res) {
    try {
      const { telephone, email } = req.body;

      if (!telephone && !email) {
        return res.status(400).json({ 
          message: 'Téléphone ou email requis pour réinitialiser le mot de passe.' 
        });
      }

      // Rechercher l'utilisateur
      const whereClause = telephone ? { telephone } : { email };
      const user = await User.findOne({ where: whereClause });

      if (!user) {
        // Pour la sécurité, ne pas révéler si l'utilisateur existe
        return res.status(200).json({ 
          message: 'Si ce compte existe, un email avec les instructions vous sera envoyé.' 
        });
      }

      // Générer un token de réinitialisation
      const resetToken = crypto.randomBytes(32).toString('hex');
      const resetTokenExpiry = new Date(Date.now() + RESET_TOKEN_EXPIRY * 1000);

      // Stocker le token dans la base (vous pouvez créer une table ResetToken ou utiliser un champ temporaire)
      // Pour simplifier, on utilise un token JWT avec expiration
      const token = jwt.sign(
        { 
          userId: user.id, 
          type: 'password_reset_client',
          telephone: user.telephone 
        },
        JWT_SECRET,
        { expiresIn: '1h' }
      );

      // TODO: Envoyer un email/SMS avec le token
      // Pour l'instant, on retourne le token (à retirer en production)
      if (process.env.NODE_ENV === 'development') {
        console.log('🔑 Token de réinitialisation (DEV ONLY):', token);
        return res.status(200).json({ 
          message: 'Token de réinitialisation généré (DEV)',
          resetToken: token, // ⚠️ À retirer en production
          expiresIn: '1h'
        });
      }

      return res.status(200).json({ 
        message: 'Si ce compte existe, un email avec les instructions vous sera envoyé.' 
      });

    } catch (error) {
      console.error('Erreur forgotPasswordClient:', error);
      return res.status(500).json({ 
        message: 'Erreur lors de la demande de réinitialisation', 
        error: error.message 
      });
    }
  },

  /**
   * 🔹 Réinitialisation de mot de passe - CLIENT
   * POST /api/users/reset-password
   */
  async resetPasswordClient(req, res) {
    try {
      const { resetToken, newPassword, telephone } = req.body;

      if (!resetToken || !newPassword) {
        return res.status(400).json({ 
          message: 'Token de réinitialisation et nouveau mot de passe requis.' 
        });
      }

      if (newPassword.length < 6) {
        return res.status(400).json({ 
          message: 'Le mot de passe doit contenir au moins 6 caractères.' 
        });
      }

      // Vérifier le token
      let decoded;
      try {
        decoded = jwt.verify(resetToken, JWT_SECRET);
      } catch (error) {
        return res.status(400).json({ 
          message: 'Token invalide ou expiré.' 
        });
      }

      // Vérifier que c'est un token de réinitialisation client
      if (decoded.type !== 'password_reset_client') {
        return res.status(400).json({ 
          message: 'Token invalide.' 
        });
      }

      // Vérifier le téléphone si fourni
      if (telephone && decoded.telephone !== telephone) {
        return res.status(400).json({ 
          message: 'Téléphone ne correspond pas au token.' 
        });
      }

      // Trouver l'utilisateur
      const user = await User.findByPk(decoded.userId);
      if (!user) {
        return res.status(404).json({ message: 'Utilisateur non trouvé.' });
      }

      // Hacher le nouveau mot de passe
      const hashedPassword = await bcrypt.hash(newPassword, 10);

      // Mettre à jour le mot de passe
      await user.update({ mot_de_passe: hashedPassword });

      return res.status(200).json({ 
        message: 'Mot de passe réinitialisé avec succès.' 
      });

    } catch (error) {
      console.error('Erreur resetPasswordClient:', error);
      return res.status(500).json({ 
        message: 'Erreur lors de la réinitialisation du mot de passe', 
        error: error.message 
      });
    }
  },

  /**
   * 🔹 Demande de réinitialisation de mot de passe - COMPAGNIE
   * POST /api/compagnies/forgot-password
   */
  async forgotPasswordCompagnie(req, res) {
    try {
      const { telephone, email } = req.body;

      if (!telephone && !email) {
        return res.status(400).json({ 
          message: 'Téléphone ou email requis pour réinitialiser le mot de passe.' 
        });
      }

      // Rechercher la compagnie
      const whereClause = telephone ? { telephone } : { email };
      const compagnie = await Compagnie.findOne({ where: whereClause });

      if (!compagnie) {
        // Pour la sécurité, ne pas révéler si la compagnie existe
        return res.status(200).json({ 
          message: 'Si ce compte existe, un email avec les instructions vous sera envoyé.' 
        });
      }

      // Générer un token de réinitialisation
      const token = jwt.sign(
        { 
          compagnieId: compagnie.id, 
          type: 'password_reset_compagnie',
          telephone: compagnie.telephone 
        },
        JWT_SECRET,
        { expiresIn: '1h' }
      );

      // TODO: Envoyer un email/SMS avec le token
      if (process.env.NODE_ENV === 'development') {
        console.log('🔑 Token de réinitialisation (DEV ONLY):', token);
        return res.status(200).json({ 
          message: 'Token de réinitialisation généré (DEV)',
          resetToken: token, // ⚠️ À retirer en production
          expiresIn: '1h'
        });
      }

      return res.status(200).json({ 
        message: 'Si ce compte existe, un email avec les instructions vous sera envoyé.' 
      });

    } catch (error) {
      console.error('Erreur forgotPasswordCompagnie:', error);
      return res.status(500).json({ 
        message: 'Erreur lors de la demande de réinitialisation', 
        error: error.message 
      });
    }
  },

  /**
   * 🔹 Réinitialisation de mot de passe - COMPAGNIE
   * POST /api/compagnies/reset-password
   */
  async resetPasswordCompagnie(req, res) {
    try {
      const { resetToken, newPassword, telephone } = req.body;

      if (!resetToken || !newPassword) {
        return res.status(400).json({ 
          message: 'Token de réinitialisation et nouveau mot de passe requis.' 
        });
      }

      if (newPassword.length < 6) {
        return res.status(400).json({ 
          message: 'Le mot de passe doit contenir au moins 6 caractères.' 
        });
      }

      // Vérifier le token
      let decoded;
      try {
        decoded = jwt.verify(resetToken, JWT_SECRET);
      } catch (error) {
        return res.status(400).json({ 
          message: 'Token invalide ou expiré.' 
        });
      }

      // Vérifier que c'est un token de réinitialisation compagnie
      if (decoded.type !== 'password_reset_compagnie') {
        return res.status(400).json({ 
          message: 'Token invalide.' 
        });
      }

      // Vérifier le téléphone si fourni
      if (telephone && decoded.telephone !== telephone) {
        return res.status(400).json({ 
          message: 'Téléphone ne correspond pas au token.' 
        });
      }

      // Trouver la compagnie
      const compagnie = await Compagnie.findByPk(decoded.compagnieId);
      if (!compagnie) {
        return res.status(404).json({ message: 'Compagnie non trouvée.' });
      }

      // Hacher le nouveau mot de passe
      const hashedPassword = await bcrypt.hash(newPassword, 10);

      // Mettre à jour le mot de passe
      await compagnie.update({ password: hashedPassword });

      return res.status(200).json({ 
        message: 'Mot de passe réinitialisé avec succès.' 
      });

    } catch (error) {
      console.error('Erreur resetPasswordCompagnie:', error);
      return res.status(500).json({ 
        message: 'Erreur lors de la réinitialisation du mot de passe', 
        error: error.message 
      });
    }
  },

  /**
   * 🔹 Demande de réinitialisation de mot de passe - SUPER ADMIN
   * POST /api/superadmin/auth/forgot-password
   */
  async forgotPasswordSuperAdmin(req, res) {
    try {
      const { email } = req.body;

      if (!email) {
        return res.status(400).json({ 
          message: 'Email requis pour réinitialiser le mot de passe.' 
        });
      }

      // Rechercher le super admin
      const user = await User.findOne({ where: { email, role: 'super_admin' } });

      if (!user) {
        // Pour la sécurité, ne pas révéler si le super admin existe
        return res.status(200).json({ 
          message: 'Si ce compte existe, un email avec les instructions vous sera envoyé.' 
        });
      }

      // Générer un token de réinitialisation
      const token = jwt.sign(
        { 
          userId: user.id, 
          type: 'password_reset_super_admin',
          email: user.email 
        },
        JWT_SECRET,
        { expiresIn: '1h' }
      );

      // TODO: Envoyer un email avec le token
      if (process.env.NODE_ENV === 'development') {
        console.log('🔑 Token de réinitialisation (DEV ONLY):', token);
        return res.status(200).json({ 
          message: 'Token de réinitialisation généré (DEV)',
          resetToken: token, // ⚠️ À retirer en production
          expiresIn: '1h'
        });
      }

      return res.status(200).json({ 
        message: 'Si ce compte existe, un email avec les instructions vous sera envoyé.' 
      });

    } catch (error) {
      console.error('Erreur forgotPasswordSuperAdmin:', error);
      return res.status(500).json({ 
        message: 'Erreur lors de la demande de réinitialisation', 
        error: error.message 
      });
    }
  },

  /**
   * 🔹 Réinitialisation de mot de passe - SUPER ADMIN
   * POST /api/superadmin/auth/reset-password
   */
  async resetPasswordSuperAdmin(req, res) {
    try {
      const { resetToken, newPassword, email } = req.body;

      if (!resetToken || !newPassword) {
        return res.status(400).json({ 
          message: 'Token de réinitialisation et nouveau mot de passe requis.' 
        });
      }

      if (newPassword.length < 8) {
        return res.status(400).json({ 
          message: 'Le mot de passe doit contenir au moins 8 caractères.' 
        });
      }

      // Vérifier le token
      let decoded;
      try {
        decoded = jwt.verify(resetToken, JWT_SECRET);
      } catch (error) {
        return res.status(400).json({ 
          message: 'Token invalide ou expiré.' 
        });
      }

      // Vérifier que c'est un token de réinitialisation super admin
      if (decoded.type !== 'password_reset_super_admin') {
        return res.status(400).json({ 
          message: 'Token invalide.' 
        });
      }

      // Vérifier l'email si fourni
      if (email && decoded.email !== email) {
        return res.status(400).json({ 
          message: 'Email ne correspond pas au token.' 
        });
      }

      // Trouver le super admin
      const user = await User.findOne({ 
        where: { id: decoded.userId, role: 'super_admin' } 
      });
      
      if (!user) {
        return res.status(404).json({ message: 'Super administrateur non trouvé.' });
      }

      // Hacher le nouveau mot de passe
      const hashedPassword = await bcrypt.hash(newPassword, 10);

      // Mettre à jour le mot de passe
      await user.update({ mot_de_passe: hashedPassword });

      return res.status(200).json({ 
        message: 'Mot de passe réinitialisé avec succès.' 
      });

    } catch (error) {
      console.error('Erreur resetPasswordSuperAdmin:', error);
      return res.status(500).json({ 
        message: 'Erreur lors de la réinitialisation du mot de passe', 
        error: error.message 
      });
    }
  }
};


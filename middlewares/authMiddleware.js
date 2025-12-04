const jwt = require("jsonwebtoken");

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

module.exports = function authMiddleware(req, res, next) {
  try {
    const authHeader = req.headers["authorization"];

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({ message: "Accès refusé : token manquant" });
    }

    const token = authHeader.split(" ")[1];

    // Vérification du token
    const decoded = jwt.verify(token, JWT_SECRET);

    // Stocker les infos utilisateur dans req.user
    req.user = {
      id: decoded.id,
      role: decoded.role || 'client', // Par défaut client si non spécifié
      compagnie_id: decoded.compagnie_id, // Pour les admins compagnie
      telephone: decoded.telephone, // Pour les clients
      email: decoded.email, // Pour les super admins
    };

    next();
  } catch (error) {
    console.error("Erreur authMiddleware:", error);
    return res.status(401).json({ message: "Token invalide ou expiré" });
  }
};

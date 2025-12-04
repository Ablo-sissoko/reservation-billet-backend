/**
 * Middleware pour vérifier les rôles des utilisateurs
 * Utilisé pour restreindre l'accès selon le type d'utilisateur
 */

module.exports = {
  // ✅ Vérifier si l'utilisateur est un client
  isClient: (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ message: "Authentification requise" });
    }
    
    if (req.user.role === 'client') {
      return next();
    }
    
    return res.status(403).json({ message: "Accès réservé aux clients" });
  },

  // ✅ Vérifier si l'utilisateur est un admin de compagnie
  isCompagnieAdmin: (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ message: "Authentification requise" });
    }
    
    // Les compagnies ont compagnie_id dans le token
    if (req.user.compagnie_id) {
      return next();
    }
    
    return res.status(403).json({ message: "Accès réservé aux administrateurs de compagnie" });
  },

  // ✅ Vérifier si l'utilisateur est un super admin
  isSuperAdmin: (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ message: "Authentification requise" });
    }
    
    if (req.user.role === 'super_admin') {
      return next();
    }
    
    return res.status(403).json({ message: "Accès réservé aux super administrateurs" });
  },

  // ✅ Vérifier si l'utilisateur est admin (compagnie ou super admin)
  isAdmin: (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ message: "Authentification requise" });
    }
    
    if (req.user.role === 'super_admin' || req.user.compagnie_id) {
      return next();
    }
    
    return res.status(403).json({ message: "Accès réservé aux administrateurs" });
  },

  // ✅ Vérifier si l'utilisateur peut accéder à sa propre compagnie
  isOwnCompagnie: (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ message: "Authentification requise" });
    }
    
    const compagnieId = parseInt(req.params.id || req.body.compagnie_id || req.query.compagnie_id);
    
    // Super admin peut accéder à tout
    if (req.user.role === 'super_admin') {
      return next();
    }
    
    // Admin compagnie peut accéder uniquement à sa compagnie
    if (req.user.compagnie_id === compagnieId) {
      return next();
    }
    
    return res.status(403).json({ message: "Accès non autorisé à cette compagnie" });
  }
};


const jwt = require("jsonwebtoken");

module.exports = function authMiddleware(req, res, next) {
  try {
    const authHeader = req.headers["authorization"];

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({ message: "Accès refusé : token manquant" });
    }

    const token = authHeader.split(" ")[1];

    // Vérification du token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Stocker les infos utilisateur dans req.user
    req.user = {
      id: decoded.id,
      role: decoded.role,
      compagnie_id: decoded.compagnie_id, // utile pour limiter accès aux bus de sa compagnie
    };

    next();
  } catch (error) {
    console.error("Erreur authMiddleware:", error);
    return res.status(401).json({ message: "Token invalide ou expiré" });
  }
};

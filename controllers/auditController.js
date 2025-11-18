// controllers/auditController.js
const { AuditLog, User } = require("../models");
const { Op } = require("sequelize");

exports.getAuditLogs = async (req, res) => {
  try {
    const { user_id, action, date_debut, date_fin, limit = 50, page = 1 } = req.query;

    const where = {};

    if (user_id) where.user_id = user_id;
    if (action) where.action = action;

    if (date_debut || date_fin) {
      where.createdAt = {};
      if (date_debut) where.createdAt[Op.gte] = new Date(date_debut);
      if (date_fin) where.createdAt[Op.lte] = new Date(date_fin);
    }

    const logs = await AuditLog.findAndCountAll({
      where,
      include: [{ model: User, attributes: ["id", "nom", "prenom", "email"] }],
      order: [["createdAt", "DESC"]],
      limit: parseInt(limit),
      offset: (page - 1) * parseInt(limit),
    });

    res.json({
      total: logs.count,
      page: parseInt(page),
      pages: Math.ceil(logs.count / limit),
      logs: logs.rows,
    });
  } catch (err) {
    console.error("Erreur récupération logs:", err);
    res.status(500).json({ message: "Erreur serveur", err });
  }
};

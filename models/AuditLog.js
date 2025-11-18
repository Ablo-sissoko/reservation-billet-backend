// models/AuditLog.js
module.exports = (sequelize, DataTypes) => {
  const AuditLog = sequelize.define("AuditLog", {
    user_id: { 
      type: DataTypes.INTEGER, 
      allowNull: true, // null si action système (ex: CRON)
    },
    performed_by: { 
      type: DataTypes.STRING, 
      allowNull: true, 
      comment: "Identité de celui qui a déclenché l’action (ex: ADMIN, CRON, API_USER)" 
    },
    action: { 
      type: DataTypes.STRING, 
      allowNull: false, 
      comment: "Type d’action : PAIEMENT_REUSSI, BILLET_EXPIRE, LOGIN, etc." 
    },
    details: { 
      type: DataTypes.JSON, 
      allowNull: true, 
      comment: "Payload additionnel (reservation_id, montant, etc.)" 
    },
    ip: { 
      type: DataTypes.STRING, 
      allowNull: true, 
      comment: "Adresse IP de l’utilisateur ou du système" 
    },
    user_agent: { 
      type: DataTypes.STRING, 
      allowNull: true, 
      comment: "User-Agent (navigateur, app mobile…)" 
    },
    createdAt: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW,
    },
  });

  return AuditLog;
};

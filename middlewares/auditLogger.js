const { AuditLog } = require("../models");

exports.auditLog = (action, performedBy = "API_USER") => {
  return async (req, res, next) => {
    res.on("finish", async () => {
      try {
        if (res.statusCode >= 200 && res.statusCode < 300) {
          await AuditLog.create({
            user_id: req.body.user_id || req.user?.id || null,
            performed_by: performedBy,
            action,
            ip: req.ip,
            user_agent: req.headers["user-agent"],
            details: {
              body: req.body,
              params: req.params,
              query: req.query,
              statusCode: res.statusCode,
            },
          });
          console.log(`📒 Audit: ${action} loggé par ${performedBy}`);
        }
      } catch (err) {
        console.error("Erreur audit log:", err);
      }
    });
    next();
  };
};

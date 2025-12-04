const cron = require("node-cron");
const { Ebillet, Reservation, Trajet, AuditLog } = require("../models");
const { Op } = require("sequelize");
const db = require("../models");

// ✅ Compteur pour limiter les logs d'erreur répétés
let connectionErrorCount = 0;
const MAX_ERROR_LOGS = 3; // Nombre max de logs d'erreur avant de se taire

// ✅ Vérifier si la base de données est disponible
const checkDatabaseConnection = async () => {
  try {
    await db.sequelize.authenticate();
    return true;
  } catch (error) {
    return false;
  }
};

// ✅ Planification du cron : toutes les heures en production, toutes les 5 minutes en dev
const cronSchedule = process.env.NODE_ENV === 'production' ? '0 * * * *' : '*/5 * * * *';

cron.schedule(cronSchedule, async () => {
  // ✅ Vérifier la connexion DB avant d'exécuter
  const isConnected = await checkDatabaseConnection();
  
  if (!isConnected) {
    connectionErrorCount++;
    if (connectionErrorCount <= MAX_ERROR_LOGS) {
      console.warn(`⚠️  Base de données non disponible - Cron expiration billets ignoré (${connectionErrorCount}/${MAX_ERROR_LOGS})`);
      if (connectionErrorCount === MAX_ERROR_LOGS) {
        console.warn('⚠️  Les erreurs de connexion DB ne seront plus loggées. Vérifiez votre configuration MySQL.');
      }
    }
    return; // Sortir silencieusement si la DB n'est pas disponible
  }

  // ✅ Réinitialiser le compteur si la connexion est rétablie
  if (connectionErrorCount > 0) {
    console.log('✅ Connexion à la base de données rétablie');
    connectionErrorCount = 0;
  }

  console.log("🔄 Vérification des billets expirés...");

  try {
    const now = new Date();

    const reservations = await Reservation.findAll({
      where: { status: "payé" },
      include: [Trajet, Ebillet],
    });

    let expiredCount = 0;

    for (const res of reservations) {
      const dateDepart = new Date(res.Trajet.date_depart);
      const [h, m] = res.Trajet.heure_depart.split(":");
      dateDepart.setHours(parseInt(h), parseInt(m), 0, 0);

      if (dateDepart < now) {
        // Expirer la réservation et le billet
        res.status = "expiré";
        await res.save();

        if (res.Ebillet) {
          res.Ebillet.statut = "expiré";
          await res.Ebillet.save();
        }

        // 👉 Ajouter un log dans AuditLog
        try {
          await AuditLog.create({
            user_id: res.user_id, // ou null si pas lié
            action: "BILLET_EXPIRE",
            details: {
              reservation_id: res.id,
              trajet_id: res.trajet_id,
              ebillet_id: res.Ebillet ? res.Ebillet.id : null,
              date_depart: res.Trajet.date_depart,
              heure_depart: res.Trajet.heure_depart,
            },
          });
        } catch (auditError) {
          // Ne pas bloquer l'expiration si l'audit log échoue
          console.warn(`⚠️  Impossible de créer le log d'audit pour la réservation ${res.id}:`, auditError.message);
        }

        expiredCount++;
      }
    }

    if (expiredCount > 0) {
      console.log(`✅ ${expiredCount} billet(s) expiré(s) et loggé(s)`);
    }
  } catch (err) {
    // ✅ Gestion d'erreur améliorée
    if (err.name === 'SequelizeConnectionRefusedError' || err.name === 'SequelizeConnectionError') {
      connectionErrorCount++;
      if (connectionErrorCount <= MAX_ERROR_LOGS) {
        console.error(`❌ Erreur de connexion DB dans le cron: ${err.message}`);
      }
    } else {
      // Autres erreurs (validation, etc.) - toujours logger
      console.error("❌ Erreur CRON expiration billets:", err.message);
      if (process.env.NODE_ENV === 'development') {
        console.error(err.stack);
      }
    }
  }
});

console.log(`✅ Cron job d'expiration des billets programmé (${cronSchedule})`);

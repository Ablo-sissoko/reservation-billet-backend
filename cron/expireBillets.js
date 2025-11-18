const cron = require("node-cron");
const { Ebillet, Reservation, Trajet, AuditLog } = require("../models");
const { Op } = require("sequelize");

cron.schedule("* * * * *", async () => { // exécution chaque minute (dev)
  console.log("🔄 Vérification des billets expirés...");

  try {
    const now = new Date();

    const reservations = await Reservation.findAll({
      where: { status: "payé" },
      include: [Trajet, Ebillet],
    });

    for (const res of reservations) {
      const dateDepart = new Date(res.Trajet.date_depart);
      const [h, m] = res.Trajet.heure_depart.split(":");
      dateDepart.setHours(h, m);

      if (dateDepart < now) {
        // Expirer la réservation et le billet
        res.status = "expiré";
        await res.save();

        if (res.Ebillet) {
          res.Ebillet.statut = "expiré";
          await res.Ebillet.save();
        }

        // 👉 Ajouter un log dans AuditLog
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

        console.log(`❌ Billet ${res.id} expiré et loggé`);
      }
    }
  } catch (err) {
    console.error("Erreur CRON expiration billets:", err);
  }
});

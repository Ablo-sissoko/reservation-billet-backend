const { Reservation, Paiement, Ebillet, Trajet, User } = require("../models");
const { v4: uuidv4 } = require("uuid");

exports.reserverEtPayer = async (req, res) => {
  const transaction = await Reservation.sequelize.transaction();
  try {
    const { user_id, trajet_id, mode, passagers } = req.body;

    // Vérifier user
    const user = await User.findByPk(user_id, { transaction });
    if (!user) {
      await transaction.rollback();
      return res.status(404).json({ message: "Utilisateur introuvable" });
    }

    // Vérifier trajet
    const trajet = await Trajet.findByPk(trajet_id, { transaction });
    if (!trajet) {
      await transaction.rollback();
      return res.status(404).json({ message: "Trajet introuvable" });
    }

    // Vérifier passagers
    if (!Array.isArray(passagers) || passagers.length === 0) {
      await transaction.rollback();
      return res.status(400).json({ message: "Liste des passagers invalide" });
    }

    if (passagers.length > trajet.place_disponibles) {
      await transaction.rollback();
      return res.status(400).json({ message: "Pas assez de places disponibles" });
    }

    // Calcul prix total
    const prix_total = passagers.length * trajet.prix;

    // Créer réservation
    const reservation = await Reservation.create(
      {
        user_id,
        trajet_id,
        passagers, // JSON (nom, prénom, âge, etc.)
        prix_total,
        status: "en_attente",
      },
      { transaction }
    );

    // Décrémenter le nombre de places disponibles
    trajet.place_disponibles -= passagers.length;
    await trajet.save({ transaction });

    // Créer paiement (MVP : en attente → simulé réussi)
    const paiement = await Paiement.create(
      {
        reservation_id: reservation.id,
        montant: prix_total,
        mode,
        statut: "réussi", // TODO: appeler API paiement
        transaction_ref: "TX-" + Date.now(),
      },
      { transaction }
    );

    // Mettre réservation à "payé"
    reservation.status = "payé";
    await reservation.save({ transaction });

    // Générer eBillet
    const ebillet = await Ebillet.create(
      {
        reservation_id: reservation.id,
        code_qr: "QR-" + uuidv4(),
        statut: "valide",
      },
      { transaction }
    );

    await transaction.commit();

    res.status(201).json({
      message: "Réservation confirmée ✅",
      reservation,
      paiement,
      ebillet,
    });

    // 👉 Ici : envoyer email/SMS async (ex: sendEmail(user.email, billetPDF))
  } catch (error) {
    await transaction.rollback();
    console.error("Erreur reservationEtPaiement:", error);
    res.status(500).json({ message: "Erreur serveur", error });
  }
};

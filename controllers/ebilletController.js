// controllers/ebilletController.js

const { Ebillet, Reservation, Trajet, Compagnie, Ville, Paiement, User } = require("../models");

module.exports = {

  async getEbilletsByUser(req, res) {
    try {
      const { userId } = req.params;

      const ebillets = await Ebillet.findAll({
        include: [
          {
            model: Reservation,
            where: { user_id: userId },
            include: [
              {
                model: Trajet,
                include: [
                  { model: Compagnie, attributes: [ "id","nom","logo_url"] },
                  { model: Ville, as: "VilleDepart", attributes: ["nom"] },
                  { model: Ville, as: "VilleArrivee", attributes: ["nom"] }
                ]
              },

              { model: Paiement, attributes: ["montant", "mode", "statut", "transaction_ref"] },
              { model: User, attributes: ["nom", "prenom", "telephone", "email"] }
            ]
          }
        ],
        order: [["createdAt", "DESC"]],
      });

      // 🔥 Formatage du JSON
      const formatted = ebillets.map(e => ({
        id: e.id,
        code_qr: e.code_qr,
        statut: e.statut,
        prix_total: e.Reservation.prix_total,
        passagers: e.Reservation.passagers,
        trajet: {
          compagnie: e.Reservation.Trajet.Compagnie.nom,
          logo_url: e.Reservation.Trajet.Compagnie.logo_url,
          compagnie_id: e.Reservation.Trajet.Compagnie.id,
          ville_depart: e.Reservation.Trajet.VilleDepart.nom,
          ville_arrivee: e.Reservation.Trajet.VilleArrivee.nom,
          date_depart: e.Reservation.Trajet.date_depart,
          heure_depart: e.Reservation.Trajet.heure_depart,
        },
        paiement: e.Reservation.Paiement
          ? {
            montant: e.Reservation.Paiement.montant,
            mode: e.Reservation.Paiement.mode,
            statut: e.Reservation.Paiement.statut,
            transaction_ref: e.Reservation.Paiement.transaction_ref,
          }
          : null,
        user: e.Reservation.User
          ? {
            nom: e.Reservation.User.nom,
            prenom: e.Reservation.User.prenom,
            telephone: e.Reservation.User.telephone,
            email: e.Reservation.User.email
          }
          : null
      }));

      res.json({ message: "E-billets de l’utilisateur récupérés ✅", ebillets: formatted });
    } catch (error) {
      console.error("Erreur getEbilletsByUser:", error);
      res.status(500).json({ message: "Erreur serveur", error });
    }
  },
  async getAllEbillets(req, res) {
    try {
      const ebillets = await Ebillet.findAll({
        include: [
          {
            model: Reservation,
            include: [
              {
                model: Trajet,
                include: [
                  { model: Compagnie, attributes: ["nom"] },
                  { model: Ville, as: "VilleDepart", attributes: ["nom"] },
                  { model: Ville, as: "VilleArrivee", attributes: ["nom"] }
                ]
              },
              { model: Paiement, attributes: ["montant", "mode", "statut", "transaction_ref"] },
              { model: User, attributes: ["nom", "prenom", "telephone", "email"] }
            ]
          }
        ]
      });

      // 🔥 Formatage JSON
      const formatted = ebillets.map(e => ({
        id: e.id,
        code_qr: e.code_qr,
        statut: e.statut,
        prix_total: e.Reservation.prix_total,
        passagers: e.Reservation.passagers,
        trajet: {
          compagnie: e.Reservation.Trajet.Compagnie.nom,
          ville_depart: e.Reservation.Trajet.VilleDepart.nom,
          ville_arrivee: e.Reservation.Trajet.VilleArrivee.nom,
          date_depart: e.Reservation.Trajet.date_depart,
          heure_depart: e.Reservation.Trajet.heure_depart,
        },
        paiement: e.Reservation.Paiement
          ? {
            montant: e.Reservation.Paiement.montant,
            mode: e.Reservation.Paiement.mode,
            statut: e.Reservation.Paiement.statut,
            transaction_ref: e.Reservation.Paiement.transaction_ref,
          }
          : null,
        user: e.Reservation.User
          ? {
            nom: e.Reservation.User.nom,
            prenom: e.Reservation.User.prenom,
            telephone: e.Reservation.User.telephone,
            email: e.Reservation.User.email
          }
          : null
      }));

      res.json({ message: "Tous les e-billets récupérés ✅", ebillets: formatted });
    } catch (error) {
      console.error("Erreur getAllEbillets:", error);
      res.status(500).json({ message: "Erreur serveur", error });
    }
  },
 async getEbilletsByCompagnie(req, res) {
  try {
    const { compagnieId } = req.params;

    const ebillets = await Ebillet.findAll({
      include: [
        {
          model: Reservation,
          required: false, // ⚠️ important pour éviter les null
          include: [
            {
              model: Trajet,
              required: true,
              where: { compagnie_id: compagnieId },
              include: [
                { model: Compagnie, attributes: ["id", "nom"] },
                { model: Ville, as: "VilleDepart", attributes: ["nom"] },
                { model: Ville, as: "VilleArrivee", attributes: ["nom"] }
              ]
            },
            { model: Paiement, attributes: ["montant", "mode", "statut", "transaction_ref"] },
            { model: User, attributes: ["nom", "prenom", "telephone", "email"] }
          ]
        }
      ],
      order: [["createdAt", "DESC"]],
    });

    if (!ebillets.length) {
      return res.status(404).json({ message: "Aucun e-billet trouvé pour cette compagnie." });
    }

    const formatted = ebillets
      .filter(e => e.Reservation && e.Reservation.Trajet) // ✅ filtrer les billets sans réservation
      .map(e => ({
        id: e.id,
        code_qr: e.code_qr,
        statut: e.statut,
        prix_total: e.Reservation?.prix_total || null,
        passagers: e.Reservation?.passagers || null,
        trajet: {
          compagnie: e.Reservation.Trajet.Compagnie.nom,
          compagnie_id: e.Reservation.Trajet.Compagnie.id,
          ville_depart: e.Reservation.Trajet.VilleDepart.nom,
          ville_arrivee: e.Reservation.Trajet.VilleArrivee.nom,
          date_depart: e.Reservation.Trajet.date_depart,
          heure_depart: e.Reservation.Trajet.heure_depart,
        },
        paiement: e.Reservation.Paiement
          ? {
              montant: e.Reservation.Paiement.montant,
              mode: e.Reservation.Paiement.mode,
              statut: e.Reservation.Paiement.statut,
              transaction_ref: e.Reservation.Paiement.transaction_ref,
            }
          : null,
        user: e.Reservation.User
          ? {
              nom: e.Reservation.User.nom,
              prenom: e.Reservation.User.prenom,
              telephone: e.Reservation.User.telephone,
              email: e.Reservation.User.email
            }
          : null
      }));

    res.json({ message: "E-billets de la compagnie récupérés ✅", ebillets: formatted });
  } catch (error) {
    console.error("Erreur getEbilletsByCompagnie:", error);
    res.status(500).json({ message: "Erreur serveur", error });
  }
}



}


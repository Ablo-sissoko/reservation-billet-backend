// controllers/paiementController.js
const { Paiement, Reservation, Trajet, Bus, Compagnie, Ville, Ebillet, User } = require('../models');
const { v4: uuidv4 } = require('uuid');

module.exports = {

  // Créer un paiement pour une réservation
  async createPaiement(req, res) {
    try {
      const user_id = req.user.id;
      const { reservation_id, montant, mode } = req.body;

      // Validation
      if (!reservation_id || !montant || !mode) {
        return res.status(400).json({ message: 'reservation_id, montant et mode sont obligatoires.' });
      }

      // Vérifier réservation
      const reservation = await Reservation.findByPk(reservation_id, { include: [Trajet] });
      if (!reservation) return res.status(404).json({ message: 'Réservation non trouvée.' });
      if (reservation.user_id !== user_id) return res.status(403).json({ message: 'Accès refusé.' });

      // Vérifier que le paiement n'a pas déjà été effectué
      const existPaiement = await Paiement.findOne({ where: { reservation_id, statut: 'réussi' } });
      if (existPaiement) return res.status(400).json({ message: 'Paiement déjà effectué pour cette réservation.' });

      // Création du paiement
      const paiement = await Paiement.create({
        reservation_id,
        montant,
        mode,
        statut: 'réussi', // ici on suppose paiement simulé, à remplacer par intégration réelle
        transaction_ref: uuidv4()
      });


      // Génération automatique de l’e-billet
      const trajet = await Trajet.findByPk(reservation.trajet_id, {
        include: [
          { model: Compagnie },
          { model: Bus },
          { model: Ville, as: 'VilleDepart' },
          { model: Ville, as: 'VilleArrivee' }
        ]
      });

      const passagers = JSON.parse(reservation.passagers);

      const codeQr = `${trajet.VilleDepart.nom}-${trajet.VilleArrivee.nom}-${passagers.length}p-${reservation.prix_total}cfa-${new Date(reservation.createdAt).toLocaleDateString()}`;

      const eBillet = await Ebillet.create({
        reservation_id,
        code_qr: codeQr,
        statut: 'valide'
      });

      return res.status(201).json({
        message: 'Paiement effectué et e-billet généré avec succès.',
        paiement,
        eBillet
      });

    } catch (error) {
      console.error('Erreur createPaiement:', error);
      return res.status(500).json({ message: 'Erreur lors du paiement', error: error.message });
    }
  },

  // Récupérer les paiements d’un utilisateur
  async getMyPaiements(req, res) {
    try {
      const user_id = req.user.id;

      const paiements = await Paiement.findAll({
        include: [
          {
            model: Reservation,
            where: { user_id },
            include: [Trajet]
          }
        ]
      });

      return res.status(200).json(paiements);

    } catch (error) {
      console.error('Erreur getMyPaiements:', error);
      return res.status(500).json({ message: 'Erreur lors de la récupération des paiements', error: error.message });
    }
  },

  // Récupérer un paiement par ID
  async getPaiementById(req, res) {
    try {
      const user_id = req.user.id;
      const { id } = req.params;

      const paiement = await Paiement.findByPk(id, {
        include: [
          {
            model: Reservation,
            include: [Trajet]
          }
        ]
      });

      if (!paiement) return res.status(404).json({ message: 'Paiement non trouvé' });
      if (paiement.Reservation.user_id !== user_id) return res.status(403).json({ message: 'Accès refusé' });

      return res.status(200).json(paiement);

    } catch (error) {
      console.error('Erreur getPaiementById:', error);
      return res.status(500).json({ message: 'Erreur lors de la récupération du paiement', error: error.message });
    }
  },


  // controllers/paiementController.js
async getPaiementsByCompagnie(req, res) {
  try {
    const compagnie_id = req.params.id;
    if (!compagnie_id) {
      return res.status(400).json({ message: "compagnie_id requis dans l'URL" });
    }

    const paiements = await Paiement.findAll({
      include: [
        {
          model: Reservation,
          required: true,
          include: [
            {
              model: Trajet,
              required: true,
              where: { compagnie_id },
              include: [
                { model: Bus },
                { model: Ville, as: "VilleDepart" },
                { model: Ville, as: "VilleArrivee" },
                {
                  model: Compagnie, // 👉 ajout ici
                  attributes: ["id", "nom", "telephone", "email"], // on récupère les infos utiles
                },
              ],
              
            },
            
          ],
        },
      ],
      order: [["createdAt", "DESC"]],
    });

    return res.status(200).json({ message: "Paiements récupérés ✅", paiements, total: paiements.length });
  } catch (error) {
    console.error("Erreur getPaiementsByCompagnie:", error);
    return res.status(500).json({
      message: "Erreur lors de la récupération des paiements de la compagnie",
      error: error.message,
    });
  }
}


};

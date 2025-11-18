// controllers/compagnieController.js
const { Compagnie, Trajet, Ville, Avis, Bus, User } = require("../models");

module.exports = {
  // Récupérer le profil complet d’une compagnie
  async getCompagnieProfile(req, res) {

    try {
      const { id } = req.params;

      const compagnie = await Compagnie.findByPk(id, {
        include: [
          {
            model: Trajet,
            include: [
              { model: Ville, as: "VilleDepart", attributes: ["id", "nom"] },
              { model: Ville, as: "VilleArrivee", attributes: ["id", "nom"] }
            ],
          },
          { model: Bus, attributes: ["id", "type", "capacite"] },
          {
            model: Avis,
            attributes: ["note", "commentaire", "user_id"],
            include: [
              { model: User, attributes: ["id", "nom", "prenom"], required: false }
            ]
          },
        ],
      });

      if (!compagnie) {
        return res.status(404).json({ message: "Compagnie non trouvée" });
      }

      // 🔹 Calcul des statistiques
      const nombreBus = compagnie.Buses?.length || 0;
      const nombreTrajets = compagnie.Trajets?.length || 0;
      const typesBus = [...new Set(compagnie.Buses.map(b => b.type))]; // unique

      // 🛠️ Formatage JSON pour le frontend
      const profile = {
        id: compagnie.id,
        nom: compagnie.nom,
        logo: compagnie.logo_url,
        description: compagnie.description,
        contact: {
          telephone: compagnie.telephone,
          email: compagnie.email,
          adresse: compagnie.adresse,
          site: compagnie.site,
        },

        // 🔹 Ajout des infos demandées
        stats: {
          nombre_bus: nombreBus,
          nombre_trajets: nombreTrajets,
          types_bus: typesBus,
        },

        bus: compagnie.Buses || [],
        horaires: compagnie.Trajets.map(t => ({
          ville_depart: t.VilleDepart?.nom,
          ville_arrivee: t.VilleArrivee?.nom,
          date_depart: t.date_depart,
          heure_depart: t.heure_depart,
          prix: t.prix,
        })),

        conditions: {
          embarquement: compagnie.conditions_embarquement,
          annulation: compagnie.conditions_annulation,
          billet_rate: compagnie.conditions_billet_rate,
        },

        avis: {
          moyenne: compagnie.Avis.length
            ? (
              compagnie.Avis.reduce((sum, a) => sum + a.note, 0) /
              compagnie.Avis.length
            ).toFixed(1)
            : null,
          commentaires: compagnie.Avis.map(a => ({
            note: a.note,
            commentaire: a.commentaire,
            user_id: a.user_id,
            user: a.User ? { id: a.User.id, nom: a.User.nom, prenom: a.User.prenom } : null,
          })),
        },
      };

      return res.status(200).json({ message: "Profil compagnie récupéré ✅", profile });
    } catch (error) {
      console.error("Erreur getCompagnieProfile:", error);
      return res.status(500).json({ message: "Erreur serveur", error: error.message });
    }
  }

};

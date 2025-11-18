// controllers/trajetController.js
const { Trajet, Compagnie, Bus, Ville } = require('../models');
const { Op } = require('sequelize');

module.exports = {

  
 // Créer un trajet pour 7 jours
async createTrajet(req, res) {
  try {
    const { compagnie_id } = req.user;
    const { bus_id, ville_depart_id, ville_arrivee_id, date_depart, heure_depart, prix } = req.body;

    // ✅ Validation des champs
    if (!bus_id || !ville_depart_id || !ville_arrivee_id || !date_depart || !heure_depart || !prix) {
      return res.status(400).json({ message: "Tous les champs sont obligatoires." });
    }

    if (ville_depart_id === ville_arrivee_id) {
      return res.status(400).json({ message: "La ville de départ et d'arrivée doivent être différentes." });
    }

    if (prix <= 0) {
      return res.status(400).json({ message: "Le prix doit être supérieur à 0." });
    }

    // ✅ Vérification de la date
    const dateDebut = new Date(date_depart);
    if (dateDebut < new Date().setHours(0, 0, 0, 0)) {
      return res.status(400).json({ message: "La date de départ doit être aujourd'hui ou dans le futur." });
    }

    // ✅ Vérification du bus et des villes
    const [bus, villeDepart, villeArrivee] = await Promise.all([
      Bus.findByPk(bus_id),
      Ville.findByPk(ville_depart_id),
      Ville.findByPk(ville_arrivee_id)
    ]);

    if (!bus) return res.status(404).json({ message: "Bus non trouvé." });
    if (!villeDepart || !villeArrivee) return res.status(404).json({ message: "Ville non trouvée." });
    if (bus.compagnie_id !== compagnie_id) {
      return res.status(403).json({ message: "Ce bus n'appartient pas à votre compagnie." });
    }

    // ✅ Calcul des dates
    const dateFin = new Date(dateDebut);
    dateFin.setDate(dateDebut.getDate() + 6);

    // ✅ Création des 7 trajets en une seule opération
    const trajetsData = [];
    for (let i = 0; i < 7; i++) {
      const dateTrajet = new Date(dateDebut);
      dateTrajet.setDate(dateDebut.getDate() + i);

      trajetsData.push({
        compagnie_id,
        bus_id,
        ville_depart_id,
        ville_arrivee_id,
        date_depart: dateTrajet,
        periode_fin: dateFin,
        heure_depart,
        prix: parseFloat(prix),
        place_disponibles: bus.capacite,
        actif: true
      });
    }

    const trajetsCrees = await Trajet.bulkCreate(trajetsData, {
      returning: true,
      include: [
        { model: Ville, as: 'VilleDepart', attributes: ['id', 'nom'] },
        { model: Ville, as: 'VilleArrivee', attributes: ['id', 'nom'] },
        { model: Bus, attributes: ['id', 'numero', 'capacite'] }
      ]
    });

    return res.status(201).json({
      success: true,
      message: "Trajet créé avec succès pour 7 jours ✅",
      periode: {
        debut: dateDebut.toISOString().split('T')[0],
        fin: dateFin.toISOString().split('T')[0]
      },
      nombre_trajets: trajetsCrees.length,
      trajets: trajetsCrees
    });

  } catch (error) {
    console.error("Erreur createTrajet:", error);
    return res.status(500).json({ 
      success: false,
      message: "Erreur lors de la création du trajet", 
      error: error.message 
    });
  }
},

  // Récupérer tous les trajets
  async getAllTrajets(req, res) {
    try {
      const trajets = await Trajet.findAll({
        include: [
          { model: Compagnie, attributes: ['id', 'nom'] },
          { model: Bus, attributes: ['id', 'numero', 'capacite'] },
          { model: Ville, as: 'VilleDepart', attributes: ['id', 'nom'] },
          { model: Ville, as: 'VilleArrivee', attributes: ['id', 'nom'] }
        ]
      });
      return res.status(200).json(trajets);
    } catch (error) {
      console.error('Erreur getAllTrajets:', error);
      return res.status(500).json({ message: 'Erreur lors de la récupération des trajets', error: error.message });
    }
  },

  // Récupérer un trajet par ID
  async getTrajetById(req, res) {
    try {
      const { id } = req.params;
      const trajet = await Trajet.findByPk(id, {
        include: [
          { model: Compagnie, attributes: ['id', 'nom'] },
          { model: Bus, attributes: ['id', 'numero'] },
          { model: Ville, as: 'VilleDepart', attributes: ['id', 'nom'] },
          { model: Ville, as: 'VilleArrivee', attributes: ['id', 'nom'] }
        ]
      });

      if (!trajet) return res.status(404).json({ message: 'Trajet non trouvé' });

      return res.status(200).json(trajet);
    } catch (error) {
      console.error('Erreur getTrajetById:', error);
      return res.status(500).json({ message: 'Erreur lors de la récupération du trajet', error: error.message });
    }
  },

  // Mettre à jour un trajet
  async updateTrajet(req, res) {
    try {
      const { id } = req.params;
      const { compagnie_id } = req.user; // sécurisation
      const { bus_id, ville_depart_id, ville_arrivee_id, date_depart, heure_depart, prix } = req.body;

      const trajet = await Trajet.findByPk(id);
      if (!trajet) return res.status(404).json({ message: 'Trajet non trouvé' });

      // Vérifier que le trajet appartient bien à la compagnie connectée
      if (trajet.compagnie_id !== compagnie_id) {
        return res.status(403).json({ message: 'Vous ne pouvez modifier que vos propres trajets.' });
      }

      // Vérifier les entités
      const [bus, depart, arrivee] = await Promise.all([
        Bus.findByPk(bus_id),
        Ville.findByPk(ville_depart_id),
        Ville.findByPk(ville_arrivee_id)
      ]);

      if (!bus || !depart || !arrivee) {
        return res.status(404).json({ message: 'Bus ou ville introuvable.' });
      }

      if (bus.compagnie_id !== compagnie_id) {
        return res.status(403).json({ message: 'Ce bus n’appartient pas à votre compagnie.' });
      }

      await trajet.update({ bus_id, ville_depart_id, ville_arrivee_id, date_depart, heure_depart, prix });

      return res.status(200).json({ message: 'Trajet mis à jour avec succès', trajet });
    } catch (error) {
      console.error('Erreur updateTrajet:', error);
      return res.status(500).json({ message: 'Erreur lors de la mise à jour du trajet', error: error.message });
    }
  },

  // Supprimer un trajet
  async deleteTrajet(req, res) {
    try {
      const { id } = req.params;
      const { compagnie_id } = req.user;

      const trajet = await Trajet.findByPk(id);
      if (!trajet) return res.status(404).json({ message: 'Trajet non trouvé' });

      if (trajet.compagnie_id !== compagnie_id) {
        return res.status(403).json({ message: 'Vous ne pouvez supprimer que vos propres trajets.' });
      }

      await trajet.destroy();
      return res.status(200).json({ message: 'Trajet supprimé avec succès' });
    } catch (error) {
      console.error('Erreur deleteTrajet:', error);
      return res.status(500).json({ message: 'Erreur lors de la suppression du trajet', error: error.message });
    }
  },

  // Get trajets by compagnies

  async getTrajetsByCompagnie(req, res) {

    try {
      const compagnie_id = req.user.compagnie_id; 

      if (!compagnie_id) return res.status(404).json({ success: false, message: 'Compagnie non trouvée.' });
      const compagnie = await Compagnie.findByPk(compagnie_id, {
        include: [
          { model: Trajet , attributes: ['id', 'compagnie_id', 'bus_id', 'ville_depart_id', 'ville_arrivee_id', 'date_depart', 'heure_depart', 'prix', 'place_disponibles'],
            include: [
              { model: Ville, as: 'VilleDepart', attributes: ['id', 'nom'] },
              { model: Ville, as: 'VilleArrivee', attributes: ['id', 'nom'] },
            ]
          },
          { model: Bus, attributes: ['id', 'numero'] },
        ]
      });

      if (!compagnie) return res.status(404).json({ success: false, message: 'Compagnie non trouvée.' });

      return res.status(200).json({ success: true, data: compagnie.Trajets });
    } catch (error) {
      console.error('Erreur getTrajetsByCompagnie:', error);
      return res.status(500).json({ success: false, message: 'Erreur lors de la récupération des trajets', details: error.message });
    }
  }


};

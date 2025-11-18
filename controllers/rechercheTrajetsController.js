const { Trajet, Ville, Compagnie, Bus } = require("../models");
const { Op } = require("sequelize");
const moment = require("moment");

const PAGE_SIZE = 10;

module.exports = {
  async rechercherTrajets(req, res) {
    try {
      const { ville_depart_id, ville_arrivee_id, date_depart, heure_depart, page = 1 } = req.query;

      if (!ville_depart_id || !ville_arrivee_id || !date_depart) {
        return res.status(400).json({
          message: "Veuillez fournir ville_depart_id, ville_arrivee_id et date_depart."
        });
      }

      const [depart, arrivee] = await Promise.all([
        Ville.findByPk(ville_depart_id),
        Ville.findByPk(ville_arrivee_id)
      ]);
      if (!depart || !arrivee) {
        return res.status(404).json({ message: "Ville de départ ou d'arrivée introuvable." });
      }

      // ✅ MODIFICATION : Recherche sur 7 jours au lieu d'un seul
      const startOfPeriod = new Date(`${date_depart}T00:00:00`);
      const endOfPeriod = new Date(startOfPeriod);
      endOfPeriod.setDate(startOfPeriod.getDate() + 6); // +6 jours = 7 jours au total

      const conditions = {
        ville_depart_id,
        ville_arrivee_id,
        date_depart: { [Op.between]: [startOfPeriod, endOfPeriod] }
      };
      
      if (heure_depart) {
        conditions.heure_depart = { [Op.gte]: heure_depart };
      }

      const offset = (parseInt(page) - 1) * PAGE_SIZE;

      const { rows: trajets, count: total } = await Trajet.findAndCountAll({
        where: conditions,
        include: [
          { model: Ville, as: "VilleDepart", attributes: ["id", "nom", "region"] },
          { model: Ville, as: "VilleArrivee", attributes: ["id", "nom", "region"] },
          { model: Compagnie, attributes: ["id", "nom", "logo_url"] }, // ✅ Retiré 'note'
          { model: Bus, attributes: ["id", "numero", "capacite", "type"] }, // ✅ Retiré 'comfort'
        ],
        order: [["date_depart", "ASC"], ["heure_depart", "ASC"]],
        limit: PAGE_SIZE,
        offset
      });

      const mappedTrajets = trajets.map(t => ({ ...formatTrajet(t), suggestion: false }));
      const totalPages = Math.ceil(total / PAGE_SIZE);

      // ✅ Si trajets trouvés, on retourne directement
      if (mappedTrajets.length > 0) {
        return res.status(200).json({
          message: mappedTrajets.length === 7 ? 
            "Série complète de trajets trouvée (7 jours) 🗓️" : 
            `Trajets trouvés (${mappedTrajets.length}/7 jours disponibles)`,
          trajets: mappedTrajets,
          suggestions: [],
          periode_recherche: {
            debut: startOfPeriod.toISOString().split('T')[0],
            fin: endOfPeriod.toISOString().split('T')[0]
          },
          page: parseInt(page),
          totalPages,
          total
        });
      }

      // 🔹 Sinon → Suggestions élargies
      let message = "Aucun trajet trouvé pour ces critères.";
      let suggestionsMapped = [];

      // Suggestions sur une période plus large (14 jours)
      const dateMin = moment(date_depart).subtract(3, "days").toDate();
      const dateMax = moment(date_depart).add(10, "days").toDate();

      let suggestions = await Trajet.findAll({
        where: {
          ville_depart_id,
          ville_arrivee_id,
          date_depart: { [Op.between]: [dateMin, dateMax] }
        },
        include: [
          { model: Ville, as: "VilleDepart", attributes: ["nom"] },
          { model: Ville, as: "VilleArrivee", attributes: ["nom"] },
          { model: Compagnie, attributes: ["id", "nom", "logo_url"] },
          { model: Bus, attributes: ["id", "numero", "capacite", "type"] },
        ],
        order: [["date_depart", "ASC"], ["heure_depart", "ASC"]],
        limit: 8
      });

      if (suggestions.length > 0) {
        message += ` Voici des trajets disponibles du ${moment(dateMin).format('DD/MM')} au ${moment(dateMax).format('DD/MM')} :`;
        suggestionsMapped = suggestions.map(t => ({ ...formatTrajet(t), suggestion: true }));
      } else {
        // 🔸 Fallback : trajets au départ de la même ville
        const altSuggestions = await Trajet.findAll({
          where: { 
            ville_depart_id,
            date_depart: { [Op.gte]: new Date() }
          },
          include: [
            { model: Ville, as: "VilleDepart", attributes: ["nom"] },
            { model: Ville, as: "VilleArrivee", attributes: ["nom"] },
            { model: Compagnie, attributes: ["id", "nom", "logo_url"] },
            { model: Bus, attributes: ["id", "numero", "capacite", "type"] },
          ],
          order: [["date_depart", "ASC"]],
          limit: 6
        });

        if (altSuggestions.length > 0) {
          message += ` Aucun trajet exact trouvé, mais voici d'autres trajets au départ de ${depart.nom} :`;
          suggestionsMapped = altSuggestions.map(t => ({ ...formatTrajet(t), suggestion: true }));
        } else {
          // 🔻 Dernier recours : trajets récents
          const fallback = await Trajet.findAll({
            where: { date_depart: { [Op.gte]: new Date() } },
            include: [
              { model: Ville, as: "VilleDepart", attributes: ["nom"] },
              { model: Ville, as: "VilleArrivee", attributes: ["nom"] },
              { model: Compagnie, attributes: ["id", "nom", "logo_url"] },
              { model: Bus, attributes: ["id", "numero", "capacite", "type"] },
            ],
            order: [["date_depart", "ASC"]],
            limit: 5
          });

          if (fallback.length > 0) {
            message += " Aucun trajet correspondant, mais voici les prochains trajets disponibles :";
            suggestionsMapped = fallback.map(t => ({ ...formatTrajet(t), suggestion: true }));
          }
        }
      }

      return res.status(200).json({
        message,
        trajets: [],
        suggestions: suggestionsMapped,
        periode_recherche: {
          debut: startOfPeriod.toISOString().split('T')[0],
          fin: endOfPeriod.toISOString().split('T')[0]
        },
        total: 0,
        page: 1,
        totalPages: 0
      });

    } catch (error) {
      console.error("Erreur rechercherTrajets:", error);
      return res.status(500).json({ message: "Erreur lors de la recherche de trajets", error: error.message });
    }
  }
};

// 🧩 Fonction utilitaire pour formater un trajet
function formatTrajet(trajet) {
  return {
    id: trajet.id,
    compagnie_id: trajet.Compagnie?.id || null,
    compagnie: trajet.Compagnie?.nom || "",
    logo: trajet.Compagnie?.logo_url || null,
    ville_depart: trajet.VilleDepart?.nom || "",
    ville_arrivee: trajet.VilleArrivee?.nom || "",
    bus_type: trajet.Bus?.type || "",
    bus_numero: trajet.Bus?.numero || "",
    capacite: trajet.Bus?.capacite || 0,
    prix: trajet.prix,
    heure_depart: trajet.heure_depart,
    date_depart: trajet.date_depart,
    place_disponible: trajet.place_disponibles || 0,
    // ✅ Ajout de la période pour information
    periode_fin: trajet.periode_fin
  };
}
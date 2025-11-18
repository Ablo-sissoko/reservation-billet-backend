// controllers/dashboardSuperAdminController.js
const { 
  Compagnie, 
  User, 
  Trajet, 
  Reservation, 
  Paiement, 
  Avis,
  Bus,
  Ville,
  Ebillet,
  Poste,
  Like,
  Commentaire
} = require("../models");
const { Op, Sequelize } = require('sequelize');
const moment = require('moment');

module.exports = {
  async getDashboardData(req, res) {
    try {
      const { periode = 'month' } = req.query;
      
      // Dates pour les filtres
      const dateRange = getDateRange(periode);
      
      // Récupération parallèle de toutes les données
      const [
        totalCompagnies,
        totalUtilisateurs,
        totalTrajets,
        totalReservations,
        totalRevenue,
        tauxOccupationMoyen,
        totalAvis,
        noteMoyenne,
        variations,
        graphiques,
        recent
      ] = await Promise.all([
        getTotalCompagnies(),
        getTotalUtilisateurs(),
        getTotalTrajets(),
        getTotalReservations(),
        getTotalRevenue(),
        getTauxOccupationMoyen(),
        getTotalAvis(),
        getNoteMoyenne(),
        getVariations(periode),
        getGraphiquesData(periode),
        getRecentActivities()
      ]);

      const dashboardData = {
        stats: {
          totalCompagnies,
          totalUtilisateurs,
          totalTrajets,
          totalReservations,
          totalRevenue,
          tauxOccupationMoyen,
          totalAvis,
          noteMoyenne
        },
        variations,
        graphiques,
        recent
      };

      return res.status(200).json({
        success: true,
        message: "Dashboard Super Admin récupéré avec succès ✅",
        data: dashboardData
      });

    } catch (error) {
      console.error("Erreur getDashboardData:", error);
      return res.status(500).json({
        success: false,
        message: "Erreur lors de la récupération du dashboard",
        error: error.message
      });
    }
  },

  async getExportData(req, res) {
    try {
      const data = await getExportData();
      
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', `attachment; filename=dashboard-export-${new Date().toISOString().split('T')[0]}.csv`);
      
      return res.send(data);
    } catch (error) {
      console.error("Erreur getExportData:", error);
      return res.status(500).json({
        success: false,
        message: "Erreur lors de l'export des données",
        error: error.message
      });
    }
  }
};

// Fonctions utilitaires
function getDateRange(periode) {
  const now = moment();
  switch (periode) {
    case 'week':
      return {
        start: now.startOf('week').toDate(),
        end: now.endOf('week').toDate()
      };
    case 'month':
      return {
        start: now.startOf('month').toDate(),
        end: now.endOf('month').toDate()
      };
    case 'quarter':
      return {
        start: now.startOf('quarter').toDate(),
        end: now.endOf('quarter').toDate()
      };
    case 'year':
      return {
        start: now.startOf('year').toDate(),
        end: now.endOf('year').toDate()
      };
    default:
      return {
        start: now.startOf('month').toDate(),
        end: now.endOf('month').toDate()
      };
  }
}

// Statistiques de base
async function getTotalCompagnies() {
  return await Compagnie.count();
}

async function getTotalUtilisateurs() {
  return await User.count();
}

async function getTotalTrajets() {
  return await Trajet.count({
    where: {
      date_depart: { [Op.gte]: new Date() }
    }
  });
}

async function getTotalReservations() {
  return await Reservation.count();
}

async function getTotalRevenue() {
  const result = await Paiement.sum('montant', {
    where: { statut: 'réussi' }
  });
  return result || 0;
}

async function getTauxOccupationMoyen() {
  const trajets = await Trajet.findAll({
    include: [Bus],
    where: { date_depart: { [Op.lte]: new Date() } }
  });

  if (trajets.length === 0) return 0;

  const tauxTotal = trajets.reduce((sum, trajet) => {
    const capacite = trajet.Bus?.capacite || 1;
    const occupation = capacite - trajet.place_disponibles;
    return sum + (occupation / capacite) * 100;
  }, 0);

  return Math.round((tauxTotal / trajets.length) * 100) / 100;
}

async function getTotalAvis() {
  return await Avis.count();
}

async function getNoteMoyenne() {
  const result = await Avis.findOne({
    attributes: [
      [Sequelize.fn('AVG', Sequelize.col('note')), 'moyenne']
    ],
    raw: true
  });
  return Math.round((result?.moyenne || 0) * 10) / 10;
}

// Variations
async function getVariations(periode) {
  const currentRange = getDateRange(periode);
  const previousRange = getDateRange(periode, true);

  const [
    compagniesCurrent,
    compagniesPrevious,
    utilisateursCurrent,
    utilisateursPrevious,
    reservationsCurrent,
    reservationsPrevious,
    revenueCurrent,
    revenuePrevious,
    trajetsCurrent,
    trajetsPrevious,
    occupationCurrent,
    occupationPrevious
  ] = await Promise.all([
    Compagnie.count({ where: { createdAt: { [Op.between]: [currentRange.start, currentRange.end] } } }),
    Compagnie.count({ where: { createdAt: { [Op.between]: [previousRange.start, previousRange.end] } } }),
    User.count({ where: { createdAt: { [Op.between]: [currentRange.start, currentRange.end] } } }),
    User.count({ where: { createdAt: { [Op.between]: [previousRange.start, previousRange.end] } } }),
    Reservation.count({ where: { createdAt: { [Op.between]: [currentRange.start, currentRange.end] } } }),
    Reservation.count({ where: { createdAt: { [Op.between]: [previousRange.start, previousRange.end] } } }),
    Paiement.sum('montant', { where: { statut: 'réussi', createdAt: { [Op.between]: [currentRange.start, currentRange.end] } } }),
    Paiement.sum('montant', { where: { statut: 'réussi', createdAt: { [Op.between]: [previousRange.start, previousRange.end] } } }),
    Trajet.count({ where: { createdAt: { [Op.between]: [currentRange.start, currentRange.end] } } }),
    Trajet.count({ where: { createdAt: { [Op.between]: [previousRange.start, previousRange.end] } } }),
    getTauxOccupationForPeriod(currentRange),
    getTauxOccupationForPeriod(previousRange)
  ]);

  return {
    compagnies: calculateVariation(compagniesCurrent, compagniesPrevious),
    utilisateurs: calculateVariation(utilisateursCurrent, utilisateursPrevious),
    reservations: calculateVariation(reservationsCurrent, reservationsPrevious),
    revenue: calculateVariation(revenueCurrent || 0, revenuePrevious || 0),
    trajets: calculateVariation(trajetsCurrent, trajetsPrevious),
    occupation: calculateVariation(occupationCurrent, occupationPrevious)
  };
}

// Graphiques
async function getGraphiquesData(periode) {
  const [revenueMensuel, occupationHebdomadaire, trajetsPopulaires, repartitionCompagnies, evolutionUtilisateurs] = await Promise.all([
    getRevenueMensuel(),
    getOccupationHebdomadaire(),
    getTrajetsPopulaires(),
    getRepartitionCompagnies(),
    getEvolutionUtilisateurs()
  ]);

  return {
    revenueMensuel,
    occupationHebdomadaire,
    trajetsPopulaires,
    repartitionCompagnies,
    evolutionUtilisateurs
  };
}

async function getRevenueMensuel() {
  const result = await Paiement.findAll({
    attributes: [
      [Sequelize.fn('DATE_FORMAT', Sequelize.col('Paiement.createdAt'), '%Y-%m'), 'mois'],
      [Sequelize.fn('SUM', Sequelize.col('montant')), 'revenue'],
      [Sequelize.fn('COUNT', Sequelize.col('id')), 'transactions']
    ],
    where: { 
      statut: 'réussi',
      createdAt: { [Op.gte]: moment().subtract(12, 'months').toDate() }
    },
    group: [Sequelize.fn('DATE_FORMAT', Sequelize.col('Paiement.createdAt'), '%Y-%m')],
    order: [[Sequelize.fn('DATE_FORMAT', Sequelize.col('Paiement.createdAt'), '%Y-%m'), 'ASC']],
    raw: true
  });

  return result.map(item => ({
    mois: moment(item.mois).format('MMM YYYY'),
    revenue: parseInt(item.revenue) || 0,
    transactions: parseInt(item.transactions) || 0
  }));
}

async function getOccupationHebdomadaire() {
  const jours = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'];
  return jours.map(jour => ({
    name: jour,
    occupation: Math.floor(Math.random() * 30) + 60 // Données simulées
  }));
}

async function getTrajetsPopulaires() {
  const result = await Reservation.findAll({
    attributes: [
      'trajet_id',
      [Sequelize.fn('COUNT', Sequelize.col('Reservation.id')), 'reservations'],
      [Sequelize.fn('SUM', Sequelize.col('prix_total')), 'revenue']
    ],
    include: [{
      model: Trajet,
      include: [
        { model: Ville, as: 'VilleDepart' },
        { model: Ville, as: 'VilleArrivee' }
      ]
    }],
    group: ['trajet_id'],
    order: [[Sequelize.fn('COUNT', Sequelize.col('Reservation.id')), 'DESC']],
    limit: 5,
    raw: true,
    nest: true
  });

  return result.map(item => ({
    name: `${item.Trajet.VilleDepart?.nom || 'Inconnu'} → ${item.Trajet.VilleArrivee?.nom || 'Inconnu'}`,
    reservations: parseInt(item.reservations) || 0,
    revenue: parseInt(item.revenue) || 0
  }));
}

async function getRepartitionCompagnies() {
  const result = await Reservation.findAll({
    attributes: [
      [Sequelize.col('Trajet.Compagnie.nom'), 'name'],
      [Sequelize.fn('COUNT', Sequelize.col('Reservation.id')), 'value'],
      [Sequelize.fn('SUM', Sequelize.col('prix_total')), 'revenue']
    ],
    include: [{
      model: Trajet,
      include: [{ model: Compagnie }]
    }],
    group: ['Trajet.Compagnie.id'],
    order: [[Sequelize.fn('COUNT', Sequelize.col('Reservation.id')), 'DESC']],
    limit: 5,
    raw: true
  });

  return result.map(item => ({
    name: item.name || 'Inconnu',
    value: parseInt(item.value) || 0,
    revenue: parseInt(item.revenue) || 0
  }));
}

async function getEvolutionUtilisateurs() {
  const result = await User.findAll({
    attributes: [
      [Sequelize.fn('DATE_FORMAT', Sequelize.col('createdAt'), '%Y-%m'), 'mois'],
      [Sequelize.fn('COUNT', Sequelize.col('id')), 'nouveaux'],
      [Sequelize.literal('(SELECT COUNT(*) FROM users u2 WHERE DATE_FORMAT(u2.createdAt, "%Y-%m") <= mois)'), 'total']
    ],
    where: {
      createdAt: { [Op.gte]: moment().subtract(12, 'months').toDate() }
    },
    group: [Sequelize.fn('DATE_FORMAT', Sequelize.col('createdAt'), '%Y-%m')],
    order: [[Sequelize.fn('DATE_FORMAT', Sequelize.col('createdAt'), '%Y-%m'), 'ASC']],
    raw: true
  });

  return result.map(item => ({
    mois: moment(item.mois).format('MMM YYYY'),
    nouveaux: parseInt(item.nouveaux) || 0,
    total: parseInt(item.total) || 0
  }));
}

// Activités récentes
async function getRecentActivities() {
  const [reservations, compagnies] = await Promise.all([
    Reservation.findAll({
      include: [
        { model: User, attributes: ['id', 'nom', 'prenom'] },
        { 
          model: Trajet, 
          include: [
            { model: Ville, as: 'VilleDepart', attributes: ['nom'] },
            { model: Ville, as: 'VilleArrivee', attributes: ['nom'] }
          ]
        }
      ],
      order: [['createdAt', 'DESC']],
      limit: 5
    }),
    Compagnie.findAll({
      order: [['createdAt', 'DESC']],
      limit: 5
    })
  ]);

  return {
    reservations: reservations.map(r => ({
      id: r.id,
      user: { prenom: r.User?.prenom || 'Inconnu', nom: r.User?.nom || '' },
      trajet: {
        ville_depart: r.Trajet?.VilleDepart?.nom || 'Inconnu',
        ville_arrivee: r.Trajet?.VilleArrivee?.nom || 'Inconnu'
      },
      prix_total: r.prix_total,
      createdAt: r.createdAt
    })),
    compagnies: compagnies.map(c => ({
      id: c.id,
      nom: c.nom,
      email: c.email,
      date_creation: c.createdAt,
      statut: 'active'
    }))
  };
}

// Fonctions utilitaires supplémentaires
async function getTauxOccupationForPeriod(dateRange) {
  const trajets = await Trajet.findAll({
    include: [Bus],
    where: { 
      date_depart: { [Op.between]: [dateRange.start, dateRange.end] }
    }
  });

  if (trajets.length === 0) return 0;

  const tauxTotal = trajets.reduce((sum, trajet) => {
    const capacite = trajet.Bus?.capacite || 1;
    const occupation = capacite - trajet.place_disponibles;
    return sum + (occupation / capacite) * 100;
  }, 0);

  return Math.round((tauxTotal / trajets.length) * 100) / 100;
}

function calculateVariation(current, previous) {
  if (previous === 0) return { valeur: current, pourcentage: 100 };
  
  const valeur = current - previous;
  const pourcentage = ((valeur / previous) * 100);
  
  return {
    valeur,
    pourcentage: Math.round(pourcentage * 100) / 100
  };
}

function getDateRange(periode, previous = false) {
  const now = moment();
  if (previous) {
    switch (periode) {
      case 'week': return { start: now.subtract(1, 'week').startOf('week').toDate(), end: now.subtract(1, 'week').endOf('week').toDate() };
      case 'month': return { start: now.subtract(1, 'month').startOf('month').toDate(), end: now.subtract(1, 'month').endOf('month').toDate() };
      case 'quarter': return { start: now.subtract(1, 'quarter').startOf('quarter').toDate(), end: now.subtract(1, 'quarter').endOf('quarter').toDate() };
      case 'year': return { start: now.subtract(1, 'year').startOf('year').toDate(), end: now.subtract(1, 'year').endOf('year').toDate() };
      default: return { start: now.subtract(1, 'month').startOf('month').toDate(), end: now.subtract(1, 'month').endOf('month').toDate() };
    }
  } else {
    switch (periode) {
      case 'week': return { start: now.startOf('week').toDate(), end: now.endOf('week').toDate() };
      case 'month': return { start: now.startOf('month').toDate(), end: now.endOf('month').toDate() };
      case 'quarter': return { start: now.startOf('quarter').toDate(), end: now.endOf('quarter').toDate() };
      case 'year': return { start: now.startOf('year').toDate(), end: now.endOf('year').toDate() };
      default: return { start: now.startOf('month').toDate(), end: now.endOf('month').toDate() };
    }
  }
}

async function getExportData() {
  // Implémentation de l'export CSV
  const data = await getDashboardDataForExport();
  
  const headers = ["Métrique", "Valeur", "Variation"];
  const rows = [
    ["Compagnies", data.stats.totalCompagnies, `${data.variations.compagnies.valeur >= 0 ? '+' : ''}${data.variations.compagnies.valeur}`],
    ["Utilisateurs", data.stats.totalUtilisateurs, `${data.variations.utilisateurs.valeur >= 0 ? '+' : ''}${data.variations.utilisateurs.valeur}`],
    ["Réservations", data.stats.totalReservations, `${data.variations.reservations.valeur >= 0 ? '+' : ''}${data.variations.reservations.valeur}`],
    ["Revenue", data.stats.totalRevenue, `${data.variations.revenue.valeur >= 0 ? '+' : ''}${data.variations.revenue.valeur}`],
  ];
  
  return [headers, ...rows].map(row => row.join(",")).join("\n");
}

async function getDashboardDataForExport() {
  // Récupère les données pour l'export
  return await module.exports.getDashboardData({ query: {} }, { 
    status: () => ({ json: (data) => data }),
    json: (data) => data
  });
}
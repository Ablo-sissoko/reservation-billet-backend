const { Trajet, Reservation, Paiement, Ebillet, Bus, Ville, User, Compagnie } = require('../models');
const { Op, Sequelize } = require('sequelize');

// Cache simple en mémoire (à remplacer par Redis en production)
const cache = new Map();
const CACHE_TTL = 2 * 60 * 1000; // 2 minutes

const getCachedData = (key) => {
  const cached = cache.get(key);
  if (cached && Date.now() - cached.timestamp < CACHE_TTL) {
    return cached.data;
  }
  return null;
};

const setCachedData = (key, data) => {
  cache.set(key, {
    data,
    timestamp: Date.now()
  });
};

const clearCache = (pattern) => {
  for (const key of cache.keys()) {
    if (key.includes(pattern)) {
      cache.delete(key);
    }
  }
};

const getDashboardStats = async (req, res) => {
  try {
    const compagnie_id = req.params.compagnieId;

    if (!compagnie_id) {
      return res.status(400).json({
        success: false,
        message: 'ID compagnie requis'
      });
    }

    // Vérifier le cache
    const cacheKey = `dashboard_${compagnie_id}`;
    const cachedData = getCachedData(cacheKey);
    
    if (cachedData) {
      return res.json({
        success: true,
        data: cachedData,
        cached: true
      });
    }

    // Récupérer toutes les données en parallèle
    const [
      statsBasiques,
      variations,
      graphiques,
      recent
    ] = await Promise.all([
      getStatsBasiques(compagnie_id),
      getVariations(compagnie_id),
      getGraphiquesData(compagnie_id),
      getRecentData(compagnie_id)
    ]);

    const resultData = {
      stats: {
        ...statsBasiques,
        variations: variations
      },
      graphiques: graphiques,
      recent: recent
    };

    // Mettre en cache
    setCachedData(cacheKey, resultData);

    res.json({
      success: true,
      data: resultData
    });

  } catch (error) {
    console.error('[Dashboard Error]', error);
    
    let message = 'Erreur interne serveur';
    let status = 500;

    if (error instanceof Sequelize.ConnectionError) {
      message = 'Erreur de connexion à la base de données';
    } else if (error instanceof Sequelize.DatabaseError) {
      message = 'Erreur base de données';
    } else if (error instanceof Sequelize.ValidationError) {
      message = 'Données invalides';
      status = 400;
    }

    res.status(status).json({
      success: false,
      message,
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// Fonction pour les statistiques de base
const getStatsBasiques = async (compagnie_id) => {
  const cacheKey = `stats_basiques_${compagnie_id}`;
  const cached = getCachedData(cacheKey);
  if (cached) return cached;

  const [
    buses,
    trajets,
    reservations,
    totalRevenue,
    clientsActifs
  ] = await Promise.all([
    Bus.findAll({ where: { compagnie_id } }),
    Trajet.findAll({ 
      where: { compagnie_id },
      include: [{ model: Bus }]
    }),
    Reservation.findAll({
      where: { status: ['confirmé', 'payé'] },
      include: [{
        model: Trajet,
        required: true,
        where: { compagnie_id }
      }]
    }),
    getTotalRevenue(compagnie_id),
    getClientsActifs(compagnie_id)
  ]);

  // Calcul du taux d'occupation
  const totalPlaces = trajets.reduce((sum, t) => {
    const capaciteBus = t.Bus?.capacite || 0;
    return sum + parseInt(capaciteBus, 10);
  }, 0);

  const placesOccupees = reservations.reduce((sum, r) => {
    const passagersCount = Array.isArray(r.passagers) ? r.passagers.length : 1;
    return sum + passagersCount;
  }, 0);

  const tauxOccupation = totalPlaces > 0 ? 
    Number(((placesOccupees / totalPlaces) * 100).toFixed(1)) : 0;

  // Total e-billets
  const totalEbillets = await Ebillet.count({
    include: [{
      model: Reservation,
      required: true,
      include: [{
        model: Trajet,
        required: true,
        where: { compagnie_id }
      }]
    }]
  });

  const result = {
    totalBus: buses.length,
    totalTrajets: trajets.length,
    totalEbillets: totalEbillets,
    totalReservations: reservations.length,
    totalRevenue,
    tauxOccupation,
    clientsActifs
  };

  setCachedData(cacheKey, result);
  return result;
};

// Fonction pour les variations dynamiques
const getVariations = async (compagnie_id) => {
  const cacheKey = `variations_${compagnie_id}`;
  const cached = getCachedData(cacheKey);
  if (cached) return cached;

  const now = new Date();

  // 1. Période actuelle (7 derniers jours)
  const lastWeekStart = new Date();
  lastWeekStart.setDate(now.getDate() - 7);

  // 2. Période précédente (8 à 14 jours avant)
  const prevWeekStart = new Date();
  prevWeekStart.setDate(now.getDate() - 14);
  const prevWeekEnd = new Date(lastWeekStart);

  // 3. Périodes mensuelles
  const thisMonthStart = new Date(now.getFullYear(), now.getMonth(), 1);
  const lastMonthStart = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  const lastMonthEnd = new Date(now.getFullYear(), now.getMonth(), 0);

  // Récupérer toutes les données de variation en parallèle
  const [
    trajetsVariation,
    busVariation,
    ebilletsVariation,
    revenueVariation,
    clientsVariation
  ] = await Promise.all([
    // Variation trajets
    (async () => {
      const trajetsThisWeek = await Trajet.count({
        where: {
          compagnie_id,
          createdAt: { [Op.gte]: lastWeekStart }
        }
      });

      const trajetsLastWeek = await Trajet.count({
        where: {
          compagnie_id,
          createdAt: { [Op.between]: [prevWeekStart, prevWeekEnd] }
        }
      });

      return {
        valeur: trajetsThisWeek - trajetsLastWeek,
        pourcentage: trajetsLastWeek > 0 ? 
          Math.round(((trajetsThisWeek - trajetsLastWeek) / trajetsLastWeek) * 100) : 0
      };
    })(),

    // Variation bus
    (async () => {
      const busThisMonth = await Bus.count({
        where: {
          compagnie_id,
          createdAt: { [Op.gte]: thisMonthStart }
        }
      });

      const busLastMonth = await Bus.count({
        where: {
          compagnie_id,
          createdAt: { [Op.between]: [lastMonthStart, lastMonthEnd] }
        }
      });

      return {
        valeur: busThisMonth - busLastMonth,
        pourcentage: busLastMonth > 0 ? 
          Math.round(((busThisMonth - busLastMonth) / busLastMonth) * 100) : 0
      };
    })(),

    // Variation e-billets
    (async () => {
      const ebilletsThisMonth = await Ebillet.count({
        include: [{
          model: Reservation,
          required: true,
          include: [{
            model: Trajet,
            required: true,
            where: { compagnie_id }
          }]
        }],
        where: { createdAt: { [Op.gte]: thisMonthStart } }
      });

      const ebilletsLastMonth = await Ebillet.count({
        include: [{
          model: Reservation,
          required: true,
          include: [{
            model: Trajet,
            required: true,
            where: { compagnie_id }
          }]
        }],
        where: {
          createdAt: { [Op.between]: [lastMonthStart, lastMonthEnd] }
        }
      });

      return {
        valeur: ebilletsThisMonth - ebilletsLastMonth,
        pourcentage: ebilletsLastMonth > 0 ? 
          Math.round(((ebilletsThisMonth - ebilletsLastMonth) / ebilletsLastMonth) * 100) : 0
      };
    })(),

    // Variation revenue
    (async () => {
      const revenueThisMonth = await Paiement.sum('montant', {
        where: {
          statut: 'réussi',
          createdAt: { [Op.gte]: thisMonthStart }
        },
        include: [{
          model: Reservation,
          required: true,
          include: [{
            model: Trajet,
            required: true,
            where: { compagnie_id }
          }]
        }]
      }) || 0;

      const revenueLastMonth = await Paiement.sum('montant', {
        where: {
          statut: 'réussi',
          createdAt: { [Op.between]: [lastMonthStart, lastMonthEnd] }
        },
        include: [{
          model: Reservation,
          required: true,
          include: [{
            model: Trajet,
            required: true,
            where: { compagnie_id }
          }]
        }]
      }) || 0;

      return {
        valeur: revenueThisMonth - revenueLastMonth,
        pourcentage: revenueLastMonth > 0 ? 
          Math.round(((revenueThisMonth - revenueLastMonth) / revenueLastMonth) * 100) : 0
      };
    })(),

    // Variation clients
    (async () => {
      const clientsThisMonth = await Reservation.count({
        distinct: true,
        col: 'user_id',
        where: {
          status: ['confirmé', 'payé'],
          createdAt: { [Op.gte]: thisMonthStart }
        },
        include: [{
          model: Trajet,
          required: true,
          where: { compagnie_id }
        }]
      });

      const clientsLastMonth = await Reservation.count({
        distinct: true,
        col: 'user_id',
        where: {
          status: ['confirmé', 'payé'],
          createdAt: { [Op.between]: [lastMonthStart, lastMonthEnd] }
        },
        include: [{
          model: Trajet,
          required: true,
          where: { compagnie_id }
        }]
      });

      return {
        valeur: clientsThisMonth - clientsLastMonth,
        pourcentage: clientsLastMonth > 0 ? 
          Math.round(((clientsThisMonth - clientsLastMonth) / clientsLastMonth) * 100) : 0
      };
    })()
  ]);

  const result = {
    bus: busVariation,
    trajets: trajetsVariation,
    ebillets: ebilletsVariation,
    revenue: revenueVariation,
    clients: clientsVariation
  };

  setCachedData(cacheKey, result);
  return result;
};

// Fonction pour les données des graphiques
const getGraphiquesData = async (compagnie_id) => {
  const cacheKey = `graphiques_${compagnie_id}`;
  const cached = getCachedData(cacheKey);
  if (cached) return cached;

  const [revenueMensuel, trajetsPopulaires, occupationHebdomadaire] = await Promise.all([
    getRevenueMensuel(compagnie_id),
    getTrajetsPopulaires(compagnie_id),
    getOccupationHebdomadaire(compagnie_id)
  ]);

  const result = {
    revenueMensuel,
    trajetsPopulaires,
    occupationHebdomadaire
  };

  setCachedData(cacheKey, result);
  return result;
};

// Fonction pour les données récentes
const getRecentData = async (compagnie_id) => {
  const cacheKey = `recent_${compagnie_id}`;
  const cached = getCachedData(cacheKey);
  if (cached) return cached;

  const [ebillets, paiements] = await Promise.all([
    // E-billets récents
    Ebillet.findAll({
      limit: 5,
      order: [['createdAt', 'DESC']],
      include: [
        {
          model: Reservation,
          required: true,
          include: [
            {
              model: User,
              attributes: ['id', 'prenom', 'nom', 'telephone']
            },
            {
              model: Trajet,
              required: true,
              where: { compagnie_id },
              include: [
                { model: Ville, as: 'VilleDepart', attributes: ['nom'] },
                { model: Ville, as: 'VilleArrivee', attributes: ['nom'] }
              ]
            }
          ]
        }
      ],
      attributes: ['id', 'code_qr', 'statut', 'createdAt']
    }),
    
    // Paiements récents
    Paiement.findAll({
      limit: 5,
      order: [['createdAt', 'DESC']],
      where: {
        statut: {
          [Op.in]: ['réussi', 'en_attente', 'échoué']
        }
      },
      include: [{
        model: Reservation,
        required: true,
        include: [{
          model: Trajet,
          required: true,
          where: { compagnie_id }
        }]
      }],
      attributes: ['id', 'montant', 'mode', 'statut', 'transaction_ref', 'createdAt']
    })
  ]);

  const result = {
    ebillets: ebillets.map(e => ({
      id: e.id,
      code_qr: e.code_qr,
      statut: e.statut,
      prix_total: e.Reservation?.prix_total || 0,
      user: e.Reservation?.User ? {
        id: e.Reservation.User.id,
        prenom: e.Reservation.User.prenom,
        nom: e.Reservation.User.nom,
        telephone: e.Reservation.User.telephone
      } : null,
      trajet: e.Reservation?.Trajet ? {
        id: e.Reservation.Trajet.id,
        ville_depart: e.Reservation.Trajet.VilleDepart?.nom,
        ville_arrivee: e.Reservation.Trajet.VilleArrivee?.nom,
        date_depart: e.Reservation.Trajet.date_depart
      } : null,
      createdAt: e.createdAt
    })),
    paiements: paiements.map(p => ({
      id: p.id,
      montant: p.montant,
      mode: p.mode,
      statut: p.statut,
      transaction_ref: p.transaction_ref,
      createdAt: p.createdAt
    }))
  };

  setCachedData(cacheKey, result);
  return result;
};

// Fonction pour le revenue mensuel
const getRevenueMensuel = async (compagnie_id) => {
  const cacheKey = `revenue_mensuel_${compagnie_id}`;
  const cached = getCachedData(cacheKey);
  if (cached) return cached;

  const currentYear = new Date().getFullYear();
  
  const revenueData = await Paiement.findAll({
    attributes: [
      [Sequelize.fn('MONTH', Sequelize.col('Paiement.createdAt')), 'mois'],
      [Sequelize.fn('SUM', Sequelize.col('Paiement.montant')), 'revenue'],
      [Sequelize.fn('COUNT', Sequelize.col('Paiement.id')), 'transactions']
    ],
    where: {
      statut: 'réussi',
      createdAt: {
        [Op.gte]: new Date(`${currentYear}-01-01`),
        [Op.lt]: new Date(`${currentYear + 1}-01-01`)
      }
    },
    include: [{
      model: Reservation,
      required: true,
      attributes: [],
      include: [{
        model: Trajet,
        required: true,
        where: { compagnie_id },
        attributes: []
      }]
    }],
    group: [Sequelize.fn('MONTH', Sequelize.col('Paiement.createdAt'))],
    raw: true
  });

  // Obtenir les 6 derniers mois dynamiquement
  const moisLabels = ['Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Jun', 'Jul', 'Aoû', 'Sep', 'Oct', 'Nov', 'Déc'];
  const currentMonth = new Date().getMonth();
  
  const result = [];
  for (let i = 5; i >= 0; i--) {
    const monthIndex = (currentMonth - i + 12) % 12;
    const moisData = revenueData.find(r => parseInt(r.mois) === monthIndex + 1);
    
    result.push({
      mois: moisLabels[monthIndex],
      revenue: moisData ? Number(parseFloat(moisData.revenue || 0).toFixed(2)) : 0,
      transactions: moisData ? parseInt(moisData.transactions || 0) : 0
    });
  }

  setCachedData(cacheKey, result);
  return result;
};

// Fonction pour les trajets populaires
const getTrajetsPopulaires = async (compagnie_id) => {
  const cacheKey = `trajets_populaires_${compagnie_id}`;
  const cached = getCachedData(cacheKey);
  if (cached) return cached;

  const trajetsStats = await Reservation.findAll({
    attributes: [
      'trajet_id',
      [Sequelize.fn('COUNT', Sequelize.col('Reservation.id')), 'reservations'],
      [Sequelize.fn('SUM', Sequelize.col('Reservation.prix_total')), 'revenue']
    ],
    where: {
      status: ['confirmé', 'payé']
    },
    include: [{
      model: Trajet,
      required: true,
      where: { compagnie_id },
      attributes: ['id'],
      include: [
        { 
          model: Ville, 
          as: 'VilleDepart',
          attributes: ['nom']
        },
        { 
          model: Ville, 
          as: 'VilleArrivee',
          attributes: ['nom']
        }
      ]
    }],
    group: [
      'trajet_id', 
      'Trajet.id', 
      'Trajet->VilleDepart.id', 
      'Trajet->VilleArrivee.id',
      'Trajet->VilleDepart.nom',
      'Trajet->VilleArrivee.nom'
    ],
    order: [[Sequelize.literal('reservations'), 'DESC']],
    limit: 6,
    raw: true,
    nest: true
  });

  const result = trajetsStats.map(stat => ({
    name: `${stat.Trajet.VilleDepart.nom} → ${stat.Trajet.VilleArrivee.nom}`,
    reservations: parseInt(stat.reservations) || 0,
    revenue: Number(parseFloat(stat.revenue || 0).toFixed(2))
  }));

  setCachedData(cacheKey, result);
  return result;
};

// Fonction pour l'occupation hebdomadaire
const getOccupationHebdomadaire = async (compagnie_id) => {
  const cacheKey = `occupation_hebdo_${compagnie_id}`;
  const cached = getCachedData(cacheKey);
  if (cached) return cached;

  const joursSemaine = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'];
  
  // Récupérer les réservations des 30 derniers jours pour avoir plus de données
  const debutPeriode = new Date();
  debutPeriode.setDate(debutPeriode.getDate() - 30);

  const reservationsData = await Reservation.findAll({
    attributes: [
      [Sequelize.fn('DAYOFWEEK', Sequelize.col('Reservation.createdAt')), 'jourSemaine'],
      [Sequelize.fn('COUNT', Sequelize.col('Reservation.id')), 'reservations']
    ],
    where: {
      status: ['confirmé', 'payé'],
      createdAt: {
        [Op.gte]: debutPeriode
      }
    },
    include: [{
      model: Trajet,
      required: true,
      where: { compagnie_id },
      attributes: []
    }],
    group: [Sequelize.fn('DAYOFWEEK', Sequelize.col('Reservation.createdAt'))],
    raw: true
  });

  // Calculer la capacité totale moyenne par jour de la semaine
  const capaciteMoyenne = await getCapaciteMoyenneParJour(compagnie_id);

  // Préparer les données pour chaque jour de la semaine
  const result = joursSemaine.map((jour, index) => {
    // MySQL DAYOFWEEK: 1=Dimanche, 2=Lundi, ..., 7=Samedi
    const jourMySQL = index === 6 ? 1 : index + 2; // Ajustement pour correspondre à MySQL
    const reservationsJour = reservationsData.find(r => parseInt(r.jourSemaine) === jourMySQL);
    const reservations = reservationsJour ? parseInt(reservationsJour.reservations) : 0;
    const capacite = capaciteMoyenne[index] || 1;
    
    // Calculer le taux d'occupation moyen pour ce jour
    const occupation = Math.min(Math.round((reservations / capacite) * 100), 100);
    
    return {
      name: jour,
      occupation: occupation || 0
    };
  });

  setCachedData(cacheKey, result);
  return result;
};

// Helper function pour la capacité moyenne par jour
const getCapaciteMoyenneParJour = async (compagnie_id) => {
  const trajets = await Trajet.findAll({
    where: { 
      compagnie_id,
      date_depart: {
        [Op.gte]: new Date(new Date().setDate(new Date().getDate() - 30))
      }
    },
    include: [{
      model: Bus,
      attributes: ['capacite'],
      required: true
    }],
    attributes: ['id', 'date_depart']
  });

  const jours = [0, 0, 0, 0, 0, 0, 0]; // Lundi à Dimanche
  const compteurs = [0, 0, 0, 0, 0, 0, 0];
  
  trajets.forEach(trajet => {
    const dateDepart = new Date(trajet.date_depart);
    const jourSemaine = dateDepart.getDay(); // 0=Dimanche, 1=Lundi, etc.
    
    // Convertir en index Lundi=0, Dimanche=6
    const index = jourSemaine === 0 ? 6 : jourSemaine - 1;
    
    const capacite = trajet.Bus?.capacite;
    if (capacite && !isNaN(capacite)) {
      jours[index] += parseInt(capacite, 10);
      compteurs[index]++;
    }
  });

  // Calculer la moyenne
  return jours.map((total, index) => 
    compteurs[index] > 0 ? Math.round(total / compteurs[index]) : 50 // Valeur par défaut
  );
};

// Fonction pour les clients actifs
const getClientsActifs = async (compagnie_id) => {
  const result = await Reservation.count({
    distinct: true,
    col: 'user_id',
    where: {
      status: ['confirmé', 'payé']
    },
    include: [{
      model: Trajet,
      required: true,
      where: { compagnie_id }
    }]
  });

  return result;
};

// Fonction pour le revenue total (optimisée)
const getTotalRevenue = async (compagnie_id) => {
  const result = await Paiement.findOne({
    attributes: [
      [Sequelize.fn('SUM', Sequelize.col('Paiement.montant')), 'totalRevenue']
    ],
    where: {
      statut: 'réussi'
    },
    include: [{
      model: Reservation,
      required: true,
      attributes: [],
      include: [{
        model: Trajet,
        required: true,
        where: { compagnie_id },
        attributes: []
      }]
    }],
    raw: true
  });

  return Number(parseFloat(result?.totalRevenue || 0).toFixed(2));
};

module.exports = {
  getDashboardStats,
  clearCache
};
// controllers/busController.js
const { Bus, Compagnie } = require('../models');
const { Op } = require('sequelize');

module.exports = {

  // 🔹 Créer un bus
  async createBus(req, res) {
    try {
      const { numero, capacite, type } = req.body;
      const compagnie_id = req.user.compagnie_id; // ✅ récupéré depuis le token

      // Validation
      if (!numero || !capacite) {
        return res.status(400).json({ success: false, message: 'Le numéro et la capacité sont obligatoires.' });
      }
      if (isNaN(capacite) || capacite <= 0) {
        return res.status(400).json({ success: false, message: 'La capacité doit être un entier positif.' });
      }
      if (type && !['VIP', 'Standard', 'Minibus'].includes(type)) {
        return res.status(400).json({ success: false, message: 'Type de bus invalide.' });
      }

      // Vérifier que la compagnie existe
      const compagnie = await Compagnie.findByPk(compagnie_id);
      if (!compagnie) return res.status(404).json({ success: false, message: 'Compagnie non trouvée.' });

      // Vérifier doublon numéro
      const existBus = await Bus.findOne({ where: { compagnie_id, numero } });
      if (existBus) return res.status(400).json({ success: false, message: 'Un bus avec ce numéro existe déjà pour cette compagnie.' });

      const bus = await Bus.create({ compagnie_id, numero, capacite, type });

      return res.status(201).json({ success: true, message: 'Bus créé avec succès', data: bus });

    } catch (error) {
      console.error('Erreur createBus:', error);
      return res.status(500).json({ success: false, message: 'Erreur lors de la création du bus', details: error.message });
    }
  },

  // 🔹 Récupérer tous les bus
  async getAllBuses(req, res) {
    try {
      const buses = await Bus.findAll({ include: { model: Compagnie, attributes: ['id', 'nom'] } });
      return res.status(200).json({ success: true, data: buses });
    } catch (error) {
      console.error('Erreur getAllBuses:', error);
      return res.status(500).json({ success: false, message: 'Erreur lors de la récupération des bus', details: error.message });
    }
  },

  // 🔹 Récupérer un bus par ID
  async getBusById(req, res) {
    try {
      const { id } = req.params;
      const bus = await Bus.findByPk(id, { include: { model: Compagnie, attributes: ['id', 'nom'] } });
      if (!bus) return res.status(404).json({ success: false, message: 'Bus non trouvé' });
      return res.status(200).json({ success: true, data: bus });
    } catch (error) {
      console.error('Erreur getBusById:', error);
      return res.status(500).json({ success: false, message: 'Erreur lors de la récupération du bus', details: error.message });
    }
  },

  // 🔹 Mettre à jour un bus
  async updateBus(req, res) {
    try {
      const { id } = req.params;
      const { numero, capacite, type } = req.body;
      const compagnie_id = req.user.compagnie_id; // ✅ sécurité : appartient bien à la compagnie ?

      const bus = await Bus.findByPk(id);
      if (!bus) return res.status(404).json({ success: false, message: 'Bus non trouvé' });

      if (bus.compagnie_id !== compagnie_id) {
        return res.status(403).json({ success: false, message: 'Vous ne pouvez modifier que vos propres bus.' });
      }

      // Validation
      if (capacite && (isNaN(capacite) || capacite <= 0)) {
        return res.status(400).json({ success: false, message: 'La capacité doit être un entier positif.' });
      }
      if (type && !['VIP', 'Standard', 'Minibus'].includes(type)) {
        return res.status(400).json({ success: false, message: 'Type de bus invalide.' });
      }

      // Vérifier doublon numéro
      if (numero) {
        const existBus = await Bus.findOne({
          where: {
            compagnie_id,
            numero,
            id: { [Op.ne]: id }
          }
        });
        if (existBus) return res.status(400).json({ success: false, message: 'Un autre bus avec ce numéro existe déjà pour cette compagnie.' });
      }

      await bus.update({ numero, capacite, type });
      return res.status(200).json({ success: true, message: 'Bus mis à jour avec succès', data: bus });

    } catch (error) {
      console.error('Erreur updateBus:', error);
      return res.status(500).json({ success: false, message: 'Erreur lors de la mise à jour du bus', details: error.message });
    }
  },

  // 🔹 Supprimer un bus
  async deleteBus(req, res) {
    try {
      const { id } = req.params;
      const compagnie_id = req.user.compagnie_id;

      const bus = await Bus.findByPk(id);
      if (!bus) return res.status(404).json({ success: false, message: 'Bus non trouvé' });

      if (bus.compagnie_id !== compagnie_id) {
        return res.status(403).json({ success: false, message: 'Vous ne pouvez supprimer que vos propres bus.' });
      }

      await bus.destroy();
      return res.status(200).json({ success: true, message: 'Bus supprimé avec succès' });

    } catch (error) {
      console.error('Erreur deleteBus:', error);
      return res.status(500).json({ success: false, message: 'Erreur lors de la suppression du bus', details: error.message });
    }
  },

  // 🔹 Récupérer tous les bus d’une compagnie
  async getBusesByCompagnie(req, res) {
    try {
      const compagnie_id = req.params.compagnie_id;
      const compagnie = await Compagnie.findByPk(compagnie_id, {
        include: { model: Bus }
      });

      if (!compagnie) return res.status(404).json({ success: false, message: 'Compagnie non trouvée.' });

      return res.status(200).json({ success: true, data: compagnie.Buses });
    } catch (error) {
      console.error('Erreur getBusesByCompagnie:', error);
      return res.status(500).json({ success: false, message: 'Erreur lors de la récupération des bus', details: error.message });
    }
  }

};

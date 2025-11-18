'use strict';

require('dotenv').config();
const fs = require('fs');
const path = require('path');
const Sequelize = require('sequelize');
const basename = path.basename(__filename);
const env = process.env.NODE_ENV || 'development';
const config = require(__dirname + '/../config/config.js')[env];
const db = {};

let sequelize;
if (config.use_env_variable) {
  sequelize = new Sequelize(process.env[config.use_env_variable], config);
} else {
  sequelize = new Sequelize(config.database, config.username, config.password, config);
}

// Charger tous les modèles automatiquement
fs
  .readdirSync(__dirname)
  .filter(file => {
    return (
      file.indexOf('.') !== 0 &&
      file !== basename &&
      file.slice(-3) === '.js' &&
      file.indexOf('.test.js') === -1
    );
  })
  .forEach(file => {
    const model = require(path.join(__dirname, file))(sequelize, Sequelize.DataTypes);
    db[model.name] = model;
  });

// Associations
db.Compagnie.hasMany(db.Bus, { foreignKey: 'compagnie_id' });
db.Bus.belongsTo(db.Compagnie, { foreignKey: 'compagnie_id' });

db.Compagnie.hasMany(db.Trajet, { foreignKey: 'compagnie_id' });
db.Trajet.belongsTo(db.Compagnie, { foreignKey: 'compagnie_id' });

db.Bus.hasMany(db.Trajet, { foreignKey: 'bus_id' });
db.Trajet.belongsTo(db.Bus, { foreignKey: 'bus_id' });

db.Ville.hasMany(db.Trajet, { foreignKey: 'ville_depart_id', as: 'Departures' });
db.Ville.hasMany(db.Trajet, { foreignKey: 'ville_arrivee_id', as: 'Arrivals' });
db.Trajet.belongsTo(db.Ville, { foreignKey: 'ville_depart_id', as: 'VilleDepart' });
db.Trajet.belongsTo(db.Ville, { foreignKey: 'ville_arrivee_id', as: 'VilleArrivee' });

db.User.hasMany(db.Reservation, { foreignKey: 'user_id' });
db.Reservation.belongsTo(db.User, { foreignKey: 'user_id' });

db.Trajet.hasMany(db.Reservation, { foreignKey: 'trajet_id' });
db.Reservation.belongsTo(db.Trajet, { foreignKey: 'trajet_id' });

db.Reservation.hasOne(db.Ebillet, { foreignKey: 'reservation_id' });
db.Ebillet.belongsTo(db.Reservation, { foreignKey: 'reservation_id' });

db.Reservation.hasOne(db.Paiement, { foreignKey: 'reservation_id' });
db.Paiement.belongsTo(db.Reservation, { foreignKey: 'reservation_id' });

db.User.hasMany(db.Notification, { foreignKey: 'user_id' });
db.Notification.belongsTo(db.User, { foreignKey: 'user_id' });

// Audit Logs
db.User.hasMany(db.AuditLog, { foreignKey: 'user_id' });
db.AuditLog.belongsTo(db.User, { foreignKey: 'user_id' });

// Relations Postes <-> Compagnies
db.Compagnie.hasMany(db.Poste, { foreignKey: 'compagnie_id' });
db.Poste.belongsTo(db.Compagnie, { foreignKey: 'compagnie_id' });


// Relations Avis <-> Compagnies
db.Compagnie.hasMany(db.Avis, { foreignKey: "compagnie_id" });
db.Avis.belongsTo(db.Compagnie, { foreignKey: "compagnie_id" });


// Relations Avis <-> Users
db.User.hasMany(db.Avis, { foreignKey: "user_id" });
db.Avis.belongsTo(db.User, { foreignKey: "user_id" });

// Likes & Commentaires <-> Postes & Users
if (db.Like && db.Commentaire) {
  db.Poste.hasMany(db.Like, { foreignKey: "poste_id", onDelete: "CASCADE" });
  db.Poste.hasMany(db.Commentaire, { foreignKey: "poste_id", onDelete: "CASCADE" });

  db.User.hasMany(db.Like, { foreignKey: "user_id", onDelete: "CASCADE" });
  db.User.hasMany(db.Commentaire, { foreignKey: "user_id", onDelete: "CASCADE" });

  db.Like.belongsTo(db.User, { foreignKey: "user_id" });
  db.Like.belongsTo(db.Poste, { foreignKey: "poste_id" });

  db.Commentaire.belongsTo(db.User, { foreignKey: "user_id" });
  db.Commentaire.belongsTo(db.Poste, { foreignKey: "poste_id" });
};

db.User.hasMany(db.Reservation, { as: 'reservations', foreignKey: 'user_id' });
db.Reservation.belongsTo(db.User, { as: 'user', foreignKey: 'user_id' });






db.sequelize = sequelize;
db.Sequelize = Sequelize;

module.exports = db;

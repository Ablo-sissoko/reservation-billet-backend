'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class Trajet extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
    }
  }
  Trajet.init({
    compagnie_id: DataTypes.INTEGER,
    bus_id: DataTypes.INTEGER,
    ville_depart_id: DataTypes.INTEGER,
    ville_arrivee_id: DataTypes.INTEGER,
    date_depart: DataTypes.DATE,
    periode_fin: DataTypes.DATE,
    heure_depart: DataTypes.STRING,
    prix: DataTypes.FLOAT,
    place_disponibles: DataTypes.INTEGER
  }, {
    sequelize,
    modelName: 'Trajet',
  });
  return Trajet;
};
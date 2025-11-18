'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class Reservation extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
    }
  }
  Reservation.init({
    user_id: DataTypes.INTEGER,
    trajet_id: DataTypes.INTEGER,
    siege_numero: DataTypes.STRING,
    status: {
      type: DataTypes.ENUM('en_attente', 'confirmé', 'annulé', 'payé'),
      allowNull: false,
      defaultValue: 'en_attente'
    },
    passagers: {
      type: DataTypes.JSON,
      allowNull: false,
      defaultValue: []
    },
    prix_total: {
      type: DataTypes.FLOAT,
      allowNull: false,
      defaultValue: 0
    }

  }, {
    sequelize,
    modelName: 'Reservation',
  });
  return Reservation;
};
'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class Paiement extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
    }
  }
  Paiement.init({
    reservation_id: DataTypes.INTEGER,
    montant: DataTypes.FLOAT,
    mode: {
      type: DataTypes.ENUM('carte', 'mobile money', 'cash'),
      allowNull: false
    },
    statut: {
      type: DataTypes.ENUM('réussi', 'échoué', 'en_attente'),
      allowNull: false,
      defaultValue: 'en_attente'
    }
    ,
    transaction_ref: DataTypes.STRING
  }, {
    sequelize,
    modelName: 'Paiement',
  });
  return Paiement;
};
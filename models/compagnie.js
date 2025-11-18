'use strict';
const {
  Model
} = require('sequelize');
const bcrypt = require('bcrypt');
module.exports = (sequelize, DataTypes) => {
  class Compagnie extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
    }
  }
  Compagnie.init({
    nom: DataTypes.STRING,
    adresse: DataTypes.STRING,
    telephone: DataTypes.STRING,
    email: DataTypes.STRING,
    logo_url: DataTypes.STRING,
    password: {
      type: DataTypes.STRING,
      allowNull: false
    },
    conditions_embarquement: DataTypes.TEXT,
    conditions_annulation: DataTypes.TEXT,
    conditions_billet_rate: DataTypes.TEXT,
  }, {
    sequelize,
    modelName: 'Compagnie',
    hooks: {
      beforeCreate: async (compagnie) => {
        if (compagnie.password) {
          compagnie.password = await bcrypt.hash(compagnie.password, 10);
        }
      },
      beforeUpdate: async (compagnie) => {
        if (compagnie.changed('password')) {
          compagnie.password = await bcrypt.hash(compagnie.password, 10);
        }
      }
    }
  });
  return Compagnie;
};
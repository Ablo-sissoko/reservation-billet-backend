'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class Ville extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
    }
  }
  Ville.init({
  nom: {
    type: DataTypes.STRING,
    allowNull: false
  },
  pays: {
    type: DataTypes.STRING,
    allowNull: false,
    defaultValue: 'Mali'
  },
  region: DataTypes.STRING,
  cercle: DataTypes.STRING,
  commune: DataTypes.STRING
}, {
  sequelize,
  modelName: 'Ville',
});
  return Ville;
};
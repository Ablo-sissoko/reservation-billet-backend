'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class Bus extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
    }
  }
  Bus.init({
    compagnie_id: DataTypes.INTEGER,
    numero: DataTypes.STRING,
    capacite: DataTypes.INTEGER,
    type: {
      type: DataTypes.ENUM('VIP', 'Standard', 'Minibus'),
      allowNull: false,
      defaultValue: 'Standard'
    }

  }, {
    sequelize,
    modelName: 'Bus',
  });
  return Bus;
};
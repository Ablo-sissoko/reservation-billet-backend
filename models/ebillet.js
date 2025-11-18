'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class Ebillet extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
    }
  }
  Ebillet.init({
    reservation_id: DataTypes.INTEGER,
    code_qr: DataTypes.STRING,
    statut: {
      type: DataTypes.ENUM('valide', 'utilisé', 'expiré'),
      allowNull: false,
      defaultValue: 'valide'
    }

  }, {
    sequelize,
    modelName: 'Ebillet',
  });
  return Ebillet;
};
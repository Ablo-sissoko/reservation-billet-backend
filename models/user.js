'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class User extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
    }
  }
  User.init({
    nom: DataTypes.STRING,
    prenom: DataTypes.STRING,
    telephone: DataTypes.STRING,
    email: DataTypes.STRING,
    adresse: DataTypes.STRING,      // <-- nouveau champ
    profession: DataTypes.STRING,   // <-- nouveau champ
    image_profile: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    
    mot_de_passe: DataTypes.STRING,
    role: {
      type: DataTypes.ENUM('client', 'compagnie_admin', 'super_admin'),
      allowNull: false,
      defaultValue: 'client'
    }
  }, {
    sequelize,
    modelName: 'User',
  });
  return User;
};
"use strict";
const { Model } = require("sequelize");

module.exports = (sequelize, DataTypes) => {
  class Commentaire extends Model {
    static associate(models) {
      Commentaire.belongsTo(models.User, { foreignKey: "user_id" });
      Commentaire.belongsTo(models.Poste, { foreignKey: "poste_id" });
    }
  }

  Commentaire.init(
    {
      user_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      poste_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      contenu: {
        type: DataTypes.TEXT,
        allowNull: false,
      },
    },
    {
      sequelize,
      modelName: "Commentaire",
    }
  );

  return Commentaire;
};

"use strict";
const { Model } = require("sequelize");

module.exports = (sequelize, DataTypes) => {
  class Poste extends Model {
    static associate(models) {
      Poste.belongsTo(models.Compagnie, { foreignKey: "compagnie_id" });
    }
  }

  Poste.init(
    {
      compagnie_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      titre: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      description: {
        type: DataTypes.TEXT,
        allowNull: false,
      },
      image: {
        type: DataTypes.STRING,
        allowNull: true,
      },
    },
    {
      sequelize,
      modelName: "Poste",
    }
  );

  return Poste;
};

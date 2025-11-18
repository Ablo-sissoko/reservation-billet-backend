"use strict";
const { Model } = require("sequelize");

module.exports = (sequelize, DataTypes) => {
  class Like extends Model {
    static associate(models) {
      Like.belongsTo(models.User, { foreignKey: "user_id" });
      Like.belongsTo(models.Poste, { foreignKey: "poste_id" });
    }
  }

  Like.init(
    {
      user_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      poste_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      type: {
        type: DataTypes.ENUM("like", "dislike"),
        allowNull: false,
      },
    },
    {
      sequelize,
      modelName: "Like",
    }
  );

  return Like;
};

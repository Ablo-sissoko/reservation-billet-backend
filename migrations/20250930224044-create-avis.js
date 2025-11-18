module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable("Avis", {
      id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true,
      },
      note: {
        type: Sequelize.INTEGER,
        allowNull: false,
      },
      commentaire: {
        type: Sequelize.TEXT,
        allowNull: true,
      },
      user_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
      },
      compagnie_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: {
          model: "Compagnies",
          key: "id",
        },
        onDelete: "CASCADE",
      },
      createdAt: Sequelize.DATE,
      updatedAt: Sequelize.DATE,
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable("Avis");
  },
};

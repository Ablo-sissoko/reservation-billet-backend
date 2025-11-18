module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.addColumn('Trajets', 'periode_fin', {
      type: Sequelize.DATE,
      allowNull: true,
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.removeColumn('Trajets', 'periode_fin');
  }
};

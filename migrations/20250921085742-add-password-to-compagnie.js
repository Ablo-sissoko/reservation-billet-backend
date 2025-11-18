'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.addColumn('Compagnies', 'password', {
      type: Sequelize.STRING,
      allowNull: false,
      defaultValue: '', // temporaire si tu as déjà des compagnies
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.removeColumn('Compagnies', 'password');
  }
};

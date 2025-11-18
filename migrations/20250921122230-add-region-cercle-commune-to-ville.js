'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.addColumn('Villes', 'region', {
      type: Sequelize.STRING
    });
    await queryInterface.addColumn('Villes', 'cercle', {
      type: Sequelize.STRING
    });
    await queryInterface.addColumn('Villes', 'commune', {
      type: Sequelize.STRING
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.removeColumn('Villes', 'region');
    await queryInterface.removeColumn('Villes', 'cercle');
    await queryInterface.removeColumn('Villes', 'commune');
  }
};

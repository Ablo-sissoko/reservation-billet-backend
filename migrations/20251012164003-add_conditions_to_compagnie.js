'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await Promise.all([
      queryInterface.addColumn('Compagnies', 'conditions_embarquement', {
        type: Sequelize.TEXT,
        allowNull: true,
      }),
      queryInterface.addColumn('Compagnies', 'conditions_annulation', {
        type: Sequelize.TEXT,
        allowNull: true,
      }),
      queryInterface.addColumn('Compagnies', 'conditions_billet_rate', {
        type: Sequelize.TEXT,
        allowNull: true,
      }),
    ]);
  },

  async down(queryInterface, Sequelize) {
    await Promise.all([
      queryInterface.removeColumn('Compagnies', 'conditions_embarquement'),
      queryInterface.removeColumn('Compagnies', 'conditions_annulation'),
      queryInterface.removeColumn('Compagnies', 'conditions_billet_rate'),
    ]);
  },
};

'use strict';
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('Buses', {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER
      },
      compagnie_id: {
        type: Sequelize.INTEGER
      },
      numero: {
        type: Sequelize.STRING
      },
      capacite: {
        type: Sequelize.INTEGER
      },
      type: {
        type: Sequelize.ENUM('VIP', 'Standard', 'Minibus'),
        allowNull: false,
        defaultValue: 'Standard'
      }
      ,
      createdAt: {
        allowNull: false,
        type: Sequelize.DATE
      },
      updatedAt: {
        allowNull: false,
        type: Sequelize.DATE
      }
    });
  },
  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('Buses');
  }
};
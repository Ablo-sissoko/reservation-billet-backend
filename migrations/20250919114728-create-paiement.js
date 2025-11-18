'use strict';
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('Paiements', {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER
      },
      reservation_id: {
        type: Sequelize.INTEGER
      },
      montant: {
        type: Sequelize.FLOAT
      },
      mode: {
        type: Sequelize.ENUM('carte', 'mobile money', 'cash'),
        allowNull: false
      },
      statut: {
        type: Sequelize.ENUM('réussi', 'échoué', 'en_attente'),
        allowNull: false,
        defaultValue: 'en_attente'
      }
      ,
      transaction_ref: {
        type: Sequelize.STRING
      },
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
    await queryInterface.dropTable('Paiements');
  }
};
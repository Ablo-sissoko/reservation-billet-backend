module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.addColumn('Users', 'image_profile', {
      type: Sequelize.STRING,
      allowNull: true,
    });
  },
  async down(queryInterface, Sequelize) {
    await queryInterface.removeColumn('Users', 'image_profile');
  }
};

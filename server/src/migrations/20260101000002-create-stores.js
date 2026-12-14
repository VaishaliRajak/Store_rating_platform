'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('stores', {
      id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false,
      },
      name: {
        type: Sequelize.STRING(60),
        allowNull: false,
      },
      email: {
        type: Sequelize.STRING(255),
        allowNull: false,
        unique: true,
      },
      address: {
        type: Sequelize.STRING(400),
        allowNull: false,
      },
      owner_id: {
        type: Sequelize.INTEGER,
        allowNull: true,
        unique: true,
        references: {
          model: 'users',
          key: 'id',
        },
        onDelete: 'SET NULL',
        onUpdate: 'CASCADE',
      },
      created_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.fn('NOW'),
      },
      updated_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.fn('NOW'),
      },
    });

    await queryInterface.addIndex('stores', ['name'], { name: 'idx_stores_name' });
    await queryInterface.addIndex('stores', ['email'], { unique: true, name: 'idx_stores_email' });
    await queryInterface.addIndex('stores', ['address'], { name: 'idx_stores_address' });
    await queryInterface.addIndex('stores', ['owner_id'], {
      unique: true,
      name: 'idx_stores_owner_id',
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable('stores');
  },
};

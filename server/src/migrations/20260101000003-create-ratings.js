'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('ratings', {
      id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false,
      },
      user_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: {
          model: 'users',
          key: 'id',
        },
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE',
      },
      store_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: {
          model: 'stores',
          key: 'id',
        },
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE',
      },
      rating: {
        type: Sequelize.SMALLINT,
        allowNull: false,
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

    await queryInterface.sequelize.query(
      'ALTER TABLE "ratings" ADD CONSTRAINT "chk_ratings_range" CHECK ("rating" BETWEEN 1 AND 5);',
    );
    await queryInterface.addIndex('ratings', ['user_id', 'store_id'], {
      unique: true,
      name: 'uq_ratings_user_store',
    });
    await queryInterface.addIndex('ratings', ['store_id'], { name: 'idx_ratings_store_id' });
    await queryInterface.addIndex('ratings', ['user_id'], { name: 'idx_ratings_user_id' });
  },

  async down(queryInterface) {
    await queryInterface.dropTable('ratings');
  },
};

const { Sequelize } = require('sequelize');
const env = require('../config/env');
const dbConfig = require('../config/database');

const currentConfig = dbConfig[env.nodeEnv] || dbConfig.development;

const sequelize = new Sequelize(
  currentConfig.database,
  currentConfig.username,
  currentConfig.password,
  currentConfig,
);

const User = require('./user.model')(sequelize);
const Store = require('./store.model')(sequelize);
const Rating = require('./rating.model')(sequelize);

User.hasOne(Store, {
  foreignKey: 'ownerId',
  as: 'ownedStore',
  onDelete: 'SET NULL',
  onUpdate: 'CASCADE',
});

Store.belongsTo(User, {
  foreignKey: 'ownerId',
  as: 'owner',
  onDelete: 'SET NULL',
  onUpdate: 'CASCADE',
});

User.hasMany(Rating, {
  foreignKey: 'userId',
  as: 'ratings',
  onDelete: 'CASCADE',
  onUpdate: 'CASCADE',
});

Rating.belongsTo(User, {
  foreignKey: 'userId',
  as: 'user',
  onDelete: 'CASCADE',
  onUpdate: 'CASCADE',
});

Store.hasMany(Rating, {
  foreignKey: 'storeId',
  as: 'ratings',
  onDelete: 'CASCADE',
  onUpdate: 'CASCADE',
});

Rating.belongsTo(Store, {
  foreignKey: 'storeId',
  as: 'store',
  onDelete: 'CASCADE',
  onUpdate: 'CASCADE',
});

module.exports = {
  sequelize,
  Sequelize,
  User,
  Store,
  Rating,
};

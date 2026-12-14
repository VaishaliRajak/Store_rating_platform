const { DataTypes } = require('sequelize');

const USER_ROLES = ['ADMIN', 'USER', 'STORE_OWNER'];

module.exports = (sequelize) => {
  const User = sequelize.define(
    'User',
    {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
      },
      name: {
        type: DataTypes.STRING(60),
        allowNull: false,
      },
      email: {
        type: DataTypes.STRING(255),
        allowNull: false,
        unique: true,
        set(value) {
          if (typeof value === 'string') {
            this.setDataValue('email', value.trim().toLowerCase());
          } else {
            this.setDataValue('email', value);
          }
        },
      },
      passwordHash: {
        type: DataTypes.STRING(255),
        allowNull: false,
        field: 'password_hash',
      },
      address: {
        type: DataTypes.STRING(400),
        allowNull: false,
      },
      role: {
        type: DataTypes.ENUM(...USER_ROLES),
        allowNull: false,
        defaultValue: 'USER',
      },
    },
    {
      tableName: 'users',
      underscored: true,
      createdAt: 'created_at',
      updatedAt: 'updated_at',
      defaultScope: {
        attributes: { exclude: ['passwordHash'] },
      },
      scopes: {
        withPassword: {
          attributes: { include: ['passwordHash'] },
        },
      },
      indexes: [
        { fields: ['name'] },
        { unique: true, fields: ['email'] },
        { fields: ['role'] },
        { fields: ['address'] },
      ],
    },
  );

  User.ROLES = USER_ROLES;
  return User;
};

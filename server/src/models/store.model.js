const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const Store = sequelize.define(
    'Store',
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
      address: {
        type: DataTypes.STRING(400),
        allowNull: false,
      },
      ownerId: {
        type: DataTypes.INTEGER,
        allowNull: true,
        unique: true,
        field: 'owner_id',
        references: {
          model: 'users',
          key: 'id',
        },
        onDelete: 'SET NULL',
        onUpdate: 'CASCADE',
      },
    },
    {
      tableName: 'stores',
      underscored: true,
      createdAt: 'created_at',
      updatedAt: 'updated_at',
      indexes: [
        { fields: ['name'] },
        { unique: true, fields: ['email'] },
        { fields: ['address'] },
        { unique: true, fields: ['owner_id'] },
      ],
    },
  );

  return Store;
};

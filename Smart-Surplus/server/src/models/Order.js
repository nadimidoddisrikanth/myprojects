const { DataTypes } = require('sequelize');
const { getSequelize } = require('../config/database');

const sequelize = getSequelize();

const Order = sequelize.define('Order', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true,
  },
  order_number: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true,
  },
  customer_user_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'users',
      key: 'id',
    },
  },
  organisation_id: {
    type: DataTypes.INTEGER,
    allowNull: true,
    references: {
      model: 'organisations',
      key: 'id',
    },
  },
  restaurant_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'restaurants',
      key: 'id',
    },
  },
  order_type: {
    type: DataTypes.ENUM('STANDARD', 'BULK'),
    defaultValue: 'STANDARD',
    allowNull: false,
  },
  fulfillment_type: {
    type: DataTypes.ENUM('PICKUP', 'DELIVERY'),
    defaultValue: 'PICKUP',
    allowNull: false,
  },
  subtotal: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
  },
  discount_total: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
  },
  final_total: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
  },
  payment_status: {
    type: DataTypes.ENUM('PENDING', 'COMPLETED', 'FAILED', 'REFUNDED'),
    defaultValue: 'COMPLETED',
    allowNull: false,
  },
  order_status: {
    type: DataTypes.ENUM(
      'PENDING',
      'CONFIRMED',
      'PREPARING_FOR_COLLECTION',
      'READY_FOR_PICKUP',
      'COMPLETED',
      'CANCELLED',
      'EXPIRED'
    ),
    defaultValue: 'PENDING',
    allowNull: false,
  },
  pickup_time: {
    type: DataTypes.DATE,
    allowNull: true,
  },
  delivery_address: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  special_notes: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
}, {
  tableName: 'orders',
  timestamps: true,
  underscored: true,
  indexes: [
    {
      fields: ['order_number'],
    },
    {
      fields: ['customer_user_id'],
    },
    {
      fields: ['restaurant_id'],
    },
    {
      fields: ['order_status'],
    },
  ],
});

module.exports = Order;

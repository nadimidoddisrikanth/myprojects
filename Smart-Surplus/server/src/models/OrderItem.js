const { DataTypes } = require('sequelize');
const { getSequelize } = require('../config/database');

const sequelize = getSequelize();

const OrderItem = sequelize.define('OrderItem', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true,
  },
  order_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'orders',
      key: 'id',
    },
    onDelete: 'CASCADE',
  },
  food_listing_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'food_listings',
      key: 'id',
    },
  },
  food_name_snapshot: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  quantity: {
    type: DataTypes.INTEGER,
    allowNull: false,
    validate: {
      min: 1,
    },
  },
  original_unit_price: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
  },
  discounted_unit_price: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
  },
  line_total: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
  },
  savings_total: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
  },
}, {
  tableName: 'order_items',
  timestamps: true,
  underscored: true,
});

module.exports = OrderItem;

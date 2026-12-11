const { DataTypes } = require('sequelize');
const { getSequelize } = require('../config/database');

const sequelize = getSequelize();

const FoodCategory = sequelize.define('FoodCategory', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true,
  },
  name: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true,
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
  icon_name: {
    type: DataTypes.STRING,
    allowNull: true,
  },
}, {
  tableName: 'food_categories',
  timestamps: true,
  underscored: true,
});

module.exports = FoodCategory;

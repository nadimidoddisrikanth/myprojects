const { DataTypes } = require('sequelize');
const { getSequelize } = require('../config/database');

const sequelize = getSequelize();

const UnsafeFoodReport = sequelize.define('UnsafeFoodReport', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true,
  },
  reporter_user_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'users',
      key: 'id',
    },
  },
  food_listing_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'food_listings',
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
  reason: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  details: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
  status: {
    type: DataTypes.ENUM('PENDING', 'INVESTIGATED', 'RESOLVED', 'DISMISSED'),
    defaultValue: 'PENDING',
    allowNull: false,
  },
}, {
  tableName: 'unsafe_food_reports',
  timestamps: true,
  underscored: true,
});

module.exports = UnsafeFoodReport;

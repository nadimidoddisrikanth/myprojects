const { DataTypes } = require('sequelize');
const { getSequelize } = require('../config/database');

const sequelize = getSequelize();

const Organisation = sequelize.define('Organisation', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true,
  },
  owner_user_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'users',
      key: 'id',
    },
    onDelete: 'CASCADE',
  },
  name: {
    type: DataTypes.STRING,
    allowNull: false,
    validate: {
      notEmpty: true,
    },
  },
  organisation_type: {
    type: DataTypes.ENUM('NGO', 'HOSTEL', 'ORPHANAGE', 'OLD_AGE_HOME', 'CHARITY', 'OTHER'),
    allowNull: false,
    defaultValue: 'NGO',
  },
  address: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  phone: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  registration_number: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  verification_status: {
    type: DataTypes.ENUM('PENDING', 'VERIFIED', 'REJECTED'),
    defaultValue: 'PENDING',
    allowNull: false,
  },
}, {
  tableName: 'organisations',
  timestamps: true,
  underscored: true,
});

module.exports = Organisation;

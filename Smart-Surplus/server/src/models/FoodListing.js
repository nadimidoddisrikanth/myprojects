const { DataTypes } = require('sequelize');
const { getSequelize } = require('../config/database');

const sequelize = getSequelize();

const FoodListing = sequelize.define('FoodListing', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true,
  },
  restaurant_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'restaurants',
      key: 'id',
    },
    onDelete: 'CASCADE',
  },
  category_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'food_categories',
      key: 'id',
    },
  },
  name: {
    type: DataTypes.STRING,
    allowNull: false,
    validate: {
      notEmpty: true,
    },
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
  image_url: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  original_price: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
    validate: {
      min: 0,
    },
  },
  discounted_price: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
    validate: {
      min: 0,
    },
  },
  discount_percentage: {
    type: DataTypes.INTEGER,
    defaultValue: 50,
    allowNull: false,
  },
  initial_quantity: {
    type: DataTypes.INTEGER,
    allowNull: false,
    validate: {
      min: 1,
    },
  },
  available_quantity: {
    type: DataTypes.INTEGER,
    allowNull: false,
    validate: {
      min: 0,
    },
  },
  reserved_quantity: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
    allowNull: false,
    validate: {
      min: 0,
    },
  },
  prepared_at: {
    type: DataTypes.DATE,
    allowNull: false,
  },
  listed_at: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW,
    allowNull: false,
  },
  collection_deadline: {
    type: DataTypes.DATE,
    allowNull: false,
  },
  expires_at: {
    type: DataTypes.DATE,
    allowNull: false,
  },
  storage_information: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
  allergen_information: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  dietary_type: {
    type: DataTypes.ENUM('VEG', 'NON_VEG', 'VEGAN'),
    defaultValue: 'VEG',
    allowNull: false,
  },
  listing_status: {
    type: DataTypes.ENUM('AVAILABLE', 'RESERVED', 'SOLD_OUT', 'EXPIRED', 'DISABLED'),
    defaultValue: 'AVAILABLE',
    allowNull: false,
  },
  pickup_instructions: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
  is_bulk_available: {
    type: DataTypes.BOOLEAN,
    defaultValue: true,
  },
}, {
  tableName: 'food_listings',
  timestamps: true,
  underscored: true,
  indexes: [
    {
      fields: ['listing_status'],
    },
    {
      fields: ['expires_at'],
    },
    {
      fields: ['collection_deadline'],
    },
    {
      fields: ['restaurant_id'],
    },
    {
      fields: ['category_id'],
    },
  ],
});

// Helper instance method to compute effective deadline
FoodListing.prototype.getEffectiveDeadline = function() {
  const expiresAtMs = new Date(this.expires_at).getTime();
  const collectionMs = new Date(this.collection_deadline).getTime();
  return new Date(Math.min(expiresAtMs, collectionMs));
};

// Helper instance method to check if expired right now
FoodListing.prototype.isExpired = function(now = new Date()) {
  const effectiveDeadline = this.getEffectiveDeadline();
  return now.getTime() >= effectiveDeadline.getTime();
};

module.exports = FoodListing;

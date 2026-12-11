const { sequelize, connectDB, getSequelize } = require('../config/database');
const User = require('./User');
const Restaurant = require('./Restaurant');
const Organisation = require('./Organisation');
const FoodCategory = require('./FoodCategory');
const FoodListing = require('./FoodListing');
const Order = require('./Order');
const OrderItem = require('./OrderItem');
const Payment = require('./Payment');
const Notification = require('./Notification');
const FoodRescueRecord = require('./FoodRescueRecord');
const UnsafeFoodReport = require('./UnsafeFoodReport');

// User <-> Restaurant
User.hasOne(Restaurant, { foreignKey: 'owner_user_id', as: 'restaurant' });
Restaurant.belongsTo(User, { foreignKey: 'owner_user_id', as: 'owner' });

// User <-> Organisation
User.hasOne(Organisation, { foreignKey: 'owner_user_id', as: 'organisation' });
Organisation.belongsTo(User, { foreignKey: 'owner_user_id', as: 'owner' });

// Restaurant <-> FoodListing
Restaurant.hasMany(FoodListing, { foreignKey: 'restaurant_id', as: 'listings' });
FoodListing.belongsTo(Restaurant, { foreignKey: 'restaurant_id', as: 'restaurant' });

// Category <-> FoodListing
FoodCategory.hasMany(FoodListing, { foreignKey: 'category_id', as: 'listings' });
FoodListing.belongsTo(FoodCategory, { foreignKey: 'category_id', as: 'category' });

// Customer <-> Order
User.hasMany(Order, { foreignKey: 'customer_user_id', as: 'orders' });
Order.belongsTo(User, { foreignKey: 'customer_user_id', as: 'customer' });

// Organisation <-> Order
Organisation.hasMany(Order, { foreignKey: 'organisation_id', as: 'bulk_orders' });
Order.belongsTo(Organisation, { foreignKey: 'organisation_id', as: 'organisation' });

// Restaurant <-> Order
Restaurant.hasMany(Order, { foreignKey: 'restaurant_id', as: 'orders' });
Order.belongsTo(Restaurant, { foreignKey: 'restaurant_id', as: 'restaurant' });

// Order <-> OrderItem
Order.hasMany(OrderItem, { foreignKey: 'order_id', as: 'items' });
OrderItem.belongsTo(Order, { foreignKey: 'order_id', as: 'order' });

// FoodListing <-> OrderItem
FoodListing.hasMany(OrderItem, { foreignKey: 'food_listing_id', as: 'order_items' });
OrderItem.belongsTo(FoodListing, { foreignKey: 'food_listing_id', as: 'food_listing' });

// Order <-> Payment
Order.hasOne(Payment, { foreignKey: 'order_id', as: 'payment' });
Payment.belongsTo(Order, { foreignKey: 'order_id', as: 'order' });

// User <-> Notification
User.hasMany(Notification, { foreignKey: 'user_id', as: 'notifications' });
Notification.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

// FoodRescueRecord associations
Order.hasOne(FoodRescueRecord, { foreignKey: 'order_id', as: 'rescue_record' });
FoodRescueRecord.belongsTo(Order, { foreignKey: 'order_id', as: 'order' });

Restaurant.hasMany(FoodRescueRecord, { foreignKey: 'restaurant_id', as: 'rescue_records' });
FoodRescueRecord.belongsTo(Restaurant, { foreignKey: 'restaurant_id', as: 'restaurant' });

// UnsafeFoodReport associations
User.hasMany(UnsafeFoodReport, { foreignKey: 'reporter_user_id', as: 'reports' });
UnsafeFoodReport.belongsTo(User, { foreignKey: 'reporter_user_id', as: 'reporter' });

FoodListing.hasMany(UnsafeFoodReport, { foreignKey: 'food_listing_id', as: 'reports' });
UnsafeFoodReport.belongsTo(FoodListing, { foreignKey: 'food_listing_id', as: 'listing' });

Restaurant.hasMany(UnsafeFoodReport, { foreignKey: 'restaurant_id', as: 'reports' });
UnsafeFoodReport.belongsTo(Restaurant, { foreignKey: 'restaurant_id', as: 'restaurant' });

module.exports = {
  sequelize,
  connectDB,
  getSequelize,
  User,
  Restaurant,
  Organisation,
  FoodCategory,
  FoodListing,
  Order,
  OrderItem,
  Payment,
  Notification,
  FoodRescueRecord,
  UnsafeFoodReport,
};

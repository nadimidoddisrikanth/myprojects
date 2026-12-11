const { Op } = require('sequelize');
const {
  User,
  Restaurant,
  Organisation,
  FoodListing,
  Order,
  OrderItem,
  FoodCategory,
  FoodRescueRecord,
  UnsafeFoodReport,
  Notification,
} = require('../models');
const NotificationService = require('../services/notificationService');

class AdminController {
  /**
   * System-wide dashboard metrics for Administrator
   */
  static async getDashboard(req, res, next) {
    try {
      const totalUsers = await User.count();
      const totalCustomers = await User.count({ where: { role: 'CUSTOMER' } });
      const totalRestaurants = await Restaurant.count();
      const pendingRestaurants = await Restaurant.count({ where: { approval_status: 'PENDING' } });
      const totalOrganisations = await Organisation.count();
      const totalListings = await FoodListing.count();
      const activeListings = await FoodListing.count({
        where: {
          listing_status: 'AVAILABLE',
          expires_at: { [Op.gt]: new Date() },
        },
      });
      const totalOrders = await Order.count();
      const completedOrders = await Order.findAll({
        where: { order_status: 'COMPLETED' },
      });

      const totalRescuePortions = await FoodRescueRecord.sum('portions_rescued') || 0;
      const totalFoodWeightKg = await FoodRescueRecord.sum('food_weight_kg') || 0;
      const totalSavings = completedOrders.reduce((sum, o) => sum + parseFloat(o.discount_total || 0), 0);
      const totalRevenue = completedOrders.reduce((sum, o) => sum + parseFloat(o.final_total || 0), 0);

      const pendingReports = await UnsafeFoodReport.count({ where: { status: 'PENDING' } });

      const recentOrders = await Order.findAll({
        limit: 8,
        order: [['created_at', 'DESC']],
        include: [
          { model: Restaurant, as: 'restaurant', attributes: ['id', 'name'] },
          { model: User, as: 'customer', attributes: ['id', 'name', 'email'] },
        ],
      });

      const pendingRestaurantList = await Restaurant.findAll({
        where: { approval_status: 'PENDING' },
        include: [{ model: User, as: 'owner', attributes: ['id', 'name', 'email', 'phone'] }],
      });

      const unsafeReports = await UnsafeFoodReport.findAll({
        limit: 10,
        order: [['created_at', 'DESC']],
        include: [
          { model: User, as: 'reporter', attributes: ['id', 'name', 'email'] },
          { model: FoodListing, as: 'listing', attributes: ['id', 'name'] },
          { model: Restaurant, as: 'restaurant', attributes: ['id', 'name'] },
        ],
      });

      return res.json({
        success: true,
        metrics: {
          total_users: totalUsers,
          total_customers: totalCustomers,
          total_restaurants: totalRestaurants,
          pending_restaurants: pendingRestaurants,
          total_organisations: totalOrganisations,
          total_listings: totalListings,
          active_listings: activeListings,
          total_orders: totalOrders,
          completed_orders: completedOrders.length,
          meals_rescued: totalRescuePortions,
          food_weight_kg: Math.round(totalFoodWeightKg * 10) / 10,
          total_customer_savings: Math.round(totalSavings * 100) / 100,
          total_platform_gmv: Math.round(totalRevenue * 100) / 100,
          pending_safety_reports: pendingReports,
        },
        recent_orders: recentOrders,
        pending_restaurants: pendingRestaurantList,
        unsafe_reports: unsafeReports,
      });
    } catch (err) {
      next(err);
    }
  }

  /**
   * List all registered users
   */
  static async getUsers(req, res, next) {
    try {
      const { role, status, search } = req.query;
      const where = {};
      if (role) where.role = role;
      if (status) where.status = status;
      if (search) {
        where[Op.or] = [
          { name: { [Op.like]: `%${search}%` } },
          { email: { [Op.like]: `%${search}%` } },
        ];
      }

      const users = await User.findAll({
        where,
        attributes: { exclude: ['password_hash'] },
        order: [['created_at', 'DESC']],
      });

      return res.json({ success: true, users });
    } catch (err) {
      next(err);
    }
  }

  /**
   * Update user status (e.g. suspend/activate)
   */
  static async updateUserStatus(req, res, next) {
    try {
      const { id } = req.params;
      const { status } = req.body;

      if (!['ACTIVE', 'SUSPENDED'].includes(status)) {
        return res.status(400).json({ success: false, message: 'Invalid status.' });
      }

      const user = await User.findByPk(id);
      if (!user) return res.status(404).json({ success: false, message: 'User not found.' });

      if (user.role === 'ADMIN') {
        return res.status(403).json({ success: false, message: 'Cannot modify administrator status.' });
      }

      user.status = status;
      await user.save();

      return res.json({ success: true, message: `User status changed to ${status}.`, user });
    } catch (err) {
      next(err);
    }
  }

  /**
   * List all restaurants
   */
  static async getRestaurants(req, res, next) {
    try {
      const restaurants = await Restaurant.findAll({
        include: [{ model: User, as: 'owner', attributes: ['id', 'name', 'email', 'phone'] }],
        order: [['created_at', 'DESC']],
      });
      return res.json({ success: true, restaurants });
    } catch (err) {
      next(err);
    }
  }

  /**
   * Approve or reject restaurant registration
   */
  static async updateRestaurantApproval(req, res, next) {
    try {
      const { id } = req.params;
      const { approval_status } = req.body;

      if (!['APPROVED', 'REJECTED', 'PENDING'].includes(approval_status)) {
        return res.status(400).json({ success: false, message: 'Invalid approval status.' });
      }

      const restaurant = await Restaurant.findByPk(id, {
        include: [{ model: User, as: 'owner' }],
      });

      if (!restaurant) {
        return res.status(404).json({ success: false, message: 'Restaurant not found.' });
      }

      restaurant.approval_status = approval_status;
      await restaurant.save();

      // Notify owner
      if (restaurant.owner) {
        await NotificationService.send(
          restaurant.owner.id,
          `Restaurant Registration ${approval_status}`,
          `Your restaurant "${restaurant.name}" has been ${approval_status.toLowerCase()} by platform administrators.`,
          'APPROVAL'
        );
      }

      return res.json({
        success: true,
        message: `Restaurant registration updated to ${approval_status}.`,
        restaurant,
      });
    } catch (err) {
      next(err);
    }
  }

  /**
   * Manage food listings (view all, disable unsafe)
   */
  static async getListings(req, res, next) {
    try {
      const listings = await FoodListing.findAll({
        include: [
          { model: Restaurant, as: 'restaurant', attributes: ['id', 'name'] },
          { model: FoodCategory, as: 'category', attributes: ['id', 'name'] },
        ],
        order: [['created_at', 'DESC']],
      });
      return res.json({ success: true, listings });
    } catch (err) {
      next(err);
    }
  }

  /**
   * Disable/update food listing
   */
  static async updateListingStatus(req, res, next) {
    try {
      const { id } = req.params;
      const { listing_status } = req.body;

      const listing = await FoodListing.findByPk(id, {
        include: [{ model: Restaurant, as: 'restaurant' }],
      });

      if (!listing) return res.status(404).json({ success: false, message: 'Listing not found.' });

      listing.listing_status = listing_status;
      await listing.save();

      if (listing.restaurant && listing.restaurant.owner_user_id) {
        await NotificationService.send(
          listing.restaurant.owner_user_id,
          'Listing Status Update by Admin',
          `Your listing "${listing.name}" has been marked as ${listing_status} by platform administration.`,
          'SYSTEM'
        );
      }

      return res.json({ success: true, message: `Listing marked as ${listing_status}.`, listing });
    } catch (err) {
      next(err);
    }
  }

  /**
   * All orders
   */
  static async getOrders(req, res, next) {
    try {
      const orders = await Order.findAll({
        include: [
          { model: User, as: 'customer', attributes: ['id', 'name', 'email'] },
          { model: Restaurant, as: 'restaurant', attributes: ['id', 'name'] },
          { model: OrderItem, as: 'items' },
        ],
        order: [['created_at', 'DESC']],
      });
      return res.json({ success: true, orders });
    } catch (err) {
      next(err);
    }
  }

  /**
   * Food Rescue Records & stats
   */
  static async getFoodRescue(req, res, next) {
    try {
      const records = await FoodRescueRecord.findAll({
        include: [
          { model: Restaurant, as: 'restaurant', attributes: ['id', 'name'] },
          { model: Order, as: 'order', attributes: ['id', 'order_number', 'final_total'] },
        ],
        order: [['recorded_at', 'DESC']],
      });

      const totalPortions = await FoodRescueRecord.sum('portions_rescued') || 0;
      const totalWeight = await FoodRescueRecord.sum('food_weight_kg') || 0;
      const totalSavings = await FoodRescueRecord.sum('savings_amount') || 0;

      return res.json({
        success: true,
        totals: {
          total_portions: totalPortions,
          total_weight_kg: Math.round(totalWeight * 10) / 10,
          total_savings: Math.round(totalSavings * 100) / 100,
        },
        records,
      });
    } catch (err) {
      next(err);
    }
  }

  /**
   * Safety reports
   */
  static async getReports(req, res, next) {
    try {
      const reports = await UnsafeFoodReport.findAll({
        include: [
          { model: User, as: 'reporter', attributes: ['id', 'name', 'email'] },
          { model: FoodListing, as: 'listing', attributes: ['id', 'name', 'listing_status'] },
          { model: Restaurant, as: 'restaurant', attributes: ['id', 'name'] },
        ],
        order: [['created_at', 'DESC']],
      });
      return res.json({ success: true, reports });
    } catch (err) {
      next(err);
    }
  }

  /**
   * Update report status
   */
  static async updateReportStatus(req, res, next) {
    try {
      const { id } = req.params;
      const { status } = req.body;

      const report = await UnsafeFoodReport.findByPk(id);
      if (!report) return res.status(404).json({ success: false, message: 'Report not found.' });

      report.status = status;
      await report.save();

      return res.json({ success: true, message: `Report marked as ${status}.`, report });
    } catch (err) {
      next(err);
    }
  }

  /**
   * Manage Categories
   */
  static async createCategory(req, res, next) {
    try {
      const { name, description, icon_name } = req.body;
      if (!name) return res.status(400).json({ success: false, message: 'Name is required' });

      const category = await FoodCategory.create({
        name: name.trim(),
        description: description ? description.trim() : null,
        icon_name: icon_name || 'Utensils',
      });

      return res.status(201).json({ success: true, category });
    } catch (err) {
      next(err);
    }
  }
}

module.exports = AdminController;

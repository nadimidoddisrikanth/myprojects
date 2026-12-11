const { Op, fn, col, literal } = require('sequelize');
const { Restaurant, FoodListing, Order, OrderItem, FoodCategory, FoodRescueRecord, User } = require('../models');

class RestaurantController {
  /**
   * Public list of approved restaurants
   */
  static async getRestaurants(req, res, next) {
    try {
      const restaurants = await Restaurant.findAll({
        where: { approval_status: 'APPROVED' },
        include: [
          {
            model: FoodListing,
            as: 'listings',
            where: {
              listing_status: 'AVAILABLE',
              available_quantity: { [Op.gt]: 0 },
              expires_at: { [Op.gt]: new Date() },
            },
            required: false,
            attributes: ['id'],
          },
        ],
        order: [['name', 'ASC']],
      });

      const result = restaurants.map((r) => {
        const json = r.toJSON();
        json.active_listings_count = json.listings ? json.listings.length : 0;
        delete json.listings;
        return json;
      });

      return res.json({ success: true, restaurants: result });
    } catch (err) {
      next(err);
    }
  }

  /**
   * Restaurant public profile + active food items
   */
  static async getRestaurantById(req, res, next) {
    try {
      const { id } = req.params;
      const now = new Date();

      const restaurant = await Restaurant.findByPk(id, {
        include: [
          {
            model: FoodListing,
            as: 'listings',
            where: {
              listing_status: 'AVAILABLE',
              available_quantity: { [Op.gt]: 0 },
              expires_at: { [Op.gt]: now },
              collection_deadline: { [Op.gt]: now },
            },
            required: false,
            include: [{ model: FoodCategory, as: 'category', attributes: ['id', 'name'] }],
          },
        ],
      });

      if (!restaurant) {
        return res.status(404).json({ success: false, message: 'Restaurant not found' });
      }

      return res.json({ success: true, restaurant });
    } catch (err) {
      next(err);
    }
  }

  /**
   * Restaurant owner private dashboard
   */
  static async getDashboard(req, res, next) {
    try {
      const restaurant = await Restaurant.findOne({
        where: { owner_user_id: req.user.id },
      });

      if (!restaurant) {
        return res.status(404).json({
          success: false,
          message: 'No restaurant associated with this user account.',
        });
      }

      const now = new Date();

      // 1. Active Listings
      const activeListings = await FoodListing.findAll({
        where: {
          restaurant_id: restaurant.id,
          listing_status: 'AVAILABLE',
          expires_at: { [Op.gt]: now },
          collection_deadline: { [Op.gt]: now },
        },
        include: [{ model: FoodCategory, as: 'category' }],
        order: [['created_at', 'DESC']],
      });

      // 2. All listings for stats
      const allListings = await FoodListing.findAll({
        where: { restaurant_id: restaurant.id },
        include: [{ model: FoodCategory, as: 'category' }],
        order: [['created_at', 'DESC']],
      });

      const totalPortionsListed = allListings.reduce((sum, item) => sum + (item.initial_quantity || 0), 0);

      // 3. Orders stats
      const orders = await Order.findAll({
        where: { restaurant_id: restaurant.id },
        include: [
          { model: OrderItem, as: 'items' },
          { model: User, as: 'customer', attributes: ['id', 'name', 'email', 'phone'] },
        ],
        order: [['created_at', 'DESC']],
      });

      const pendingOrders = orders.filter((o) => o.order_status === 'PENDING').length;
      const completedOrders = orders.filter((o) => o.order_status === 'COMPLETED');
      const completedOrdersCount = completedOrders.length;

      // Portions sold
      let portionsSold = 0;
      let totalRevenue = 0;
      let totalFoodWastePreventedKg = 0;

      completedOrders.forEach((order) => {
        totalRevenue += parseFloat(order.final_total || 0);
        order.items.forEach((item) => {
          portionsSold += item.quantity;
          totalFoodWastePreventedKg += item.quantity * 0.45; // ~0.45 kg per meal portion average
        });
      });

      // Daily orders chart data (last 7 days)
      const last7Days = [];
      for (let i = 6; i >= 0; i--) {
        const d = new Date();
        d.setDate(d.getDate() - i);
        const dateStr = d.toISOString().split('T')[0];
        const dayOrders = orders.filter((o) => {
          const rawDate = o.created_at || o.createdAt;
          if (!rawDate) return false;
          try {
            const dateObj = new Date(rawDate);
            return !isNaN(dateObj.getTime()) && dateObj.toISOString().split('T')[0] === dateStr;
          } catch {
            return false;
          }
        });
        const daySales = dayOrders.reduce((sum, o) => sum + parseFloat(o.final_total || 0), 0);
        last7Days.push({
          date: dateStr,
          orders: dayOrders.length,
          revenue: Math.round(daySales * 100) / 100,
        });
      }

      // Popular food items
      const itemCounts = {};
      completedOrders.forEach((order) => {
        order.items.forEach((item) => {
          itemCounts[item.food_name_snapshot] = (itemCounts[item.food_name_snapshot] || 0) + item.quantity;
        });
      });

      const popularItems = Object.keys(itemCounts)
        .map((name) => ({ name, portions: itemCounts[name] }))
        .sort((a, b) => b.portions - a.portions)
        .slice(0, 5);

      return res.json({
        success: true,
        restaurant,
        metrics: {
          active_listings_count: activeListings.length,
          total_portions_listed: totalPortionsListed,
          portions_sold: portionsSold,
          orders_awaiting_confirmation: pendingOrders,
          completed_orders_count: completedOrdersCount,
          revenue_earned: Math.round(totalRevenue * 100) / 100,
          food_waste_prevented_kg: Math.round(totalFoodWastePreventedKg * 10) / 10,
        },
        charts: {
          daily_orders: last7Days,
          popular_items: popularItems,
        },
        active_listings: activeListings,
        all_listings: allListings,
        recent_orders: orders.slice(0, 10),
      });
    } catch (err) {
      next(err);
    }
  }

  /**
   * Restaurant owner incoming orders
   */
  static async getRestaurantOrders(req, res, next) {
    try {
      const restaurant = await Restaurant.findOne({
        where: { owner_user_id: req.user.id },
      });

      if (!restaurant) {
        return res.status(404).json({ success: false, message: 'Restaurant profile not found.' });
      }

      const orders = await Order.findAll({
        where: { restaurant_id: restaurant.id },
        include: [
          { model: OrderItem, as: 'items' },
          { model: User, as: 'customer', attributes: ['id', 'name', 'email', 'phone'] },
        ],
        order: [['created_at', 'DESC']],
      });

      return res.json({ success: true, orders });
    } catch (err) {
      next(err);
    }
  }

  /**
   * Update restaurant profile
   */
  static async updateProfile(req, res, next) {
    try {
      const restaurant = await Restaurant.findOne({
        where: { owner_user_id: req.user.id },
      });

      if (!restaurant) {
        return res.status(404).json({ success: false, message: 'Restaurant profile not found.' });
      }

      const { name, description, address, phone, allows_delivery, fssai_license } = req.body;
      if (name) restaurant.name = name;
      if (description !== undefined) restaurant.description = description;
      if (address) restaurant.address = address;
      if (phone !== undefined) restaurant.phone = phone;
      if (allows_delivery !== undefined) restaurant.allows_delivery = !!allows_delivery;
      if (fssai_license !== undefined) restaurant.fssai_license = fssai_license;

      await restaurant.save();

      return res.json({
        success: true,
        message: 'Restaurant profile updated successfully.',
        restaurant,
      });
    } catch (err) {
      next(err);
    }
  }
}

module.exports = RestaurantController;

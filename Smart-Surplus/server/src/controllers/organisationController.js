const { Op } = require('sequelize');
const { Organisation, Order, OrderItem, FoodListing, Restaurant, Payment, User } = require('../models');
const FoodExpiryService = require('../services/foodExpiryService');
const OrderController = require('./orderController');

class OrganisationController {
  /**
   * Get current organisation profile and order history
   */
  static async getMe(req, res, next) {
    try {
      const organisation = await Organisation.findOne({
        where: { owner_user_id: req.user.id },
      });

      if (!organisation) {
        return res.status(404).json({ success: false, message: 'No organisation profile found for this user.' });
      }

      const bulkOrders = await Order.findAll({
        where: { organisation_id: organisation.id },
        include: [
          { model: OrderItem, as: 'items' },
          { model: Restaurant, as: 'restaurant', attributes: ['id', 'name', 'address', 'phone'] },
          { model: Payment, as: 'payment' },
        ],
        order: [['created_at', 'DESC']],
      });

      // Calculate total portions received and savings
      let totalMealsRescued = 0;
      let totalSavings = 0;
      let totalSpent = 0;

      bulkOrders.forEach((o) => {
        if (o.order_status === 'COMPLETED') {
          totalSavings += parseFloat(o.discount_total || 0);
          totalSpent += parseFloat(o.final_total || 0);
          o.items.forEach((item) => {
            totalMealsRescued += item.quantity;
          });
        }
      });

      return res.json({
        success: true,
        organisation,
        metrics: {
          total_orders: bulkOrders.length,
          meals_rescued: totalMealsRescued,
          total_savings: Math.round(totalSavings * 100) / 100,
          total_spent: Math.round(totalSpent * 100) / 100,
        },
        orders: bulkOrders,
      });
    } catch (err) {
      next(err);
    }
  }

  /**
   * Browse food listings eligible for bulk orders
   */
  static async getBulkListings(req, res, next) {
    try {
      const now = new Date();
      const listings = await FoodListing.findAll({
        where: {
          listing_status: 'AVAILABLE',
          is_bulk_available: true,
          available_quantity: { [Op.gte]: 5 }, // Minimum bulk threshold
          expires_at: { [Op.gt]: now },
          collection_deadline: { [Op.gt]: now },
        },
        include: [
          {
            model: Restaurant,
            as: 'restaurant',
            attributes: ['id', 'name', 'address', 'phone', 'allows_delivery'],
          },
        ],
        order: [['available_quantity', 'DESC']],
      });

      const enriched = listings.map((l) => {
        const json = l.toJSON();
        const check = FoodExpiryService.checkOrderable(l, now);
        json.time_remaining_ms = check.timeRemainingMs;
        json.effective_deadline = check.effectiveDeadline;
        return json;
      });

      return res.json({ success: true, listings: enriched });
    } catch (err) {
      next(err);
    }
  }

  /**
   * Submit a bulk order request
   */
  static async createBulkOrder(req, res, next) {
    try {
      let organisation = await Organisation.findOne({
        where: { owner_user_id: req.user.id },
      });

      if (!organisation) {
        // If user is registered as customer or organisation without profile, create one on the fly
        organisation = await Organisation.create({
          owner_user_id: req.user.id,
          name: `${req.user.name}'s Community Organization`,
          organisation_type: 'NGO',
          address: 'Community Center',
          phone: req.user.phone || '',
          verification_status: 'VERIFIED',
        });
      }

      req.body.order_type = 'BULK';
      req.body.organisation_id = organisation.id;

      // Delegate to OrderController with atomic transaction and deadline checks
      return OrderController.createOrder(req, res, next);
    } catch (err) {
      next(err);
    }
  }
}

module.exports = OrganisationController;

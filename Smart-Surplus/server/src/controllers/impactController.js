const { Order, OrderItem, FoodListing, Restaurant, Organisation, FoodRescueRecord } = require('../models');

class ImpactController {
  /**
   * Public aggregate impact statistics
   */
  static async getImpactStats(req, res, next) {
    try {
      // 1. Total eligible portions listed across all listings
      const allListings = await FoodListing.findAll({
        attributes: ['initial_quantity', 'available_quantity'],
      });
      const totalPortionsListed = allListings.reduce((sum, item) => sum + (item.initial_quantity || 0), 0);

      // 2. Verified completed orders ONLY
      const completedOrders = await Order.findAll({
        where: { order_status: 'COMPLETED' },
        include: [{ model: OrderItem, as: 'items' }],
      });

      let totalPortionsRescued = 0;
      let totalCustomerSavings = 0;

      completedOrders.forEach((o) => {
        totalCustomerSavings += parseFloat(o.discount_total || 0);
        o.items.forEach((item) => {
          totalPortionsRescued += item.quantity;
        });
      });

      // 3. Participating entities
      const participatingRestaurants = await Restaurant.count({
        where: { approval_status: 'APPROVED' },
      });

      const participatingOrganisations = await Organisation.count({
        where: { verification_status: 'VERIFIED' },
      });

      // 4. Estimated food weight rescued (0.45 kg average per meal portion)
      const estimatedWeightKg = Math.round(totalPortionsRescued * 0.45 * 10) / 10;

      // 5. Monthly impact trend (last 6 months)
      const monthlyStats = [];
      for (let i = 5; i >= 0; i--) {
        const d = new Date();
        d.setMonth(d.getMonth() - i);
        const monthName = d.toLocaleString('default', { month: 'short' });
        const year = d.getFullYear();
        const monthKey = `${monthName} ${year}`;

        const monthOrders = completedOrders.filter((o) => {
          const raw = o.created_at || o.createdAt;
          if (!raw) return false;
          const od = new Date(raw);
          return !isNaN(od.getTime()) && od.getMonth() === d.getMonth() && od.getFullYear() === d.getFullYear();
        });

        let monthPortions = 0;
        let monthSavings = 0;
        monthOrders.forEach((mo) => {
          monthSavings += parseFloat(mo.discount_total || 0);
          mo.items.forEach((item) => {
            monthPortions += item.quantity;
          });
        });

        monthlyStats.push({
          month: monthKey,
          portions: monthPortions,
          savings: Math.round(monthSavings * 100) / 100,
          weight_kg: Math.round(monthPortions * 0.45 * 10) / 10,
        });
      }

      return res.json({
        success: true,
        data: {
          total_portions_listed: totalPortionsListed,
          total_portions_rescued: totalPortionsRescued,
          total_customer_savings: Math.round(totalCustomerSavings * 100) / 100,
          participating_restaurants: participatingRestaurants,
          participating_organisations: participatingOrganisations,
          estimated_weight_rescued_kg: estimatedWeightKg,
          completed_orders_count: completedOrders.length,
          monthly_trends: monthlyStats,
          verified_source: 'MySQL Persistent Database Audit Log',
        },
      });
    } catch (err) {
      next(err);
    }
  }
}

module.exports = ImpactController;

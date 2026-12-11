const { sequelize, Order, OrderItem, FoodListing, Restaurant, Payment, User, Organisation, FoodRescueRecord, Notification } = require('../models');
const PricingService = require('../services/pricingService');
const FoodExpiryService = require('../services/foodExpiryService');
const NotificationService = require('../services/notificationService');

class OrderController {
  /**
   * Validate cart items without submitting order
   */
  static async validateCart(req, res, next) {
    try {
      const { items } = req.body;
      if (!items || !Array.isArray(items) || items.length === 0) {
        return res.json({
          success: true,
          valid: true,
          items: [],
          subtotal: 0,
          discount_total: 0,
          final_total: 0,
        });
      }

      const now = new Date();
      const validatedItems = [];
      const warnings = [];
      let allValid = true;

      for (const item of items) {
        const listing = await FoodListing.findByPk(item.food_listing_id, {
          include: [{ model: Restaurant, as: 'restaurant', attributes: ['id', 'name'] }],
        });

        if (!listing) {
          warnings.push(`Item ID ${item.food_listing_id} is no longer available.`);
          allValid = false;
          continue;
        }

        const check = FoodExpiryService.checkOrderable(listing, now);
        if (!check.isOrderable) {
          warnings.push(`"${listing.name}" has expired or reached its collection deadline.`);
          allValid = false;
        } else if (listing.available_quantity < item.quantity) {
          warnings.push(`"${listing.name}" only has ${listing.available_quantity} portion(s) available.`);
          allValid = false;
        }

        validatedItems.push({
          foodListing: listing,
          quantity: item.quantity,
          is_orderable: check.isOrderable,
          effective_deadline: check.effectiveDeadline,
          available_quantity: listing.available_quantity,
        });
      }

      const totals = PricingService.computeOrderTotals(
        validatedItems.filter((i) => i.is_orderable).map((i) => ({ foodListing: i.foodListing, quantity: i.quantity }))
      );

      return res.json({
        success: true,
        valid: allValid,
        warnings,
        subtotal: totals.subtotal,
        discount_total: totals.discountTotal,
        final_total: totals.finalTotal,
        items: validatedItems.map((vi) => ({
          food_listing_id: vi.foodListing.id,
          name: vi.foodListing.name,
          image_url: vi.foodListing.image_url,
          restaurant_name: vi.foodListing.restaurant.name,
          original_unit_price: vi.foodListing.original_price,
          discounted_unit_price: vi.foodListing.discounted_price,
          quantity: vi.quantity,
          available_quantity: vi.available_quantity,
          is_orderable: vi.is_orderable,
          effective_deadline: vi.effective_deadline,
        })),
      });
    } catch (err) {
      next(err);
    }
  }

  /**
   * Checkout & create order using database transaction and stock lock
   */
  static async createOrder(req, res, next) {
    const t = await sequelize.transaction();
    try {
      const {
        items,
        fulfillment_type = 'PICKUP',
        delivery_address,
        pickup_time,
        special_notes,
        payment_method = 'SIMULATED_CARD',
        order_type = 'STANDARD',
        organisation_id = null,
      } = req.body;

      if (!items || !Array.isArray(items) || items.length === 0) {
        await t.rollback();
        return res.status(400).json({
          success: false,
          message: 'Order must contain at least one surplus food item.',
        });
      }

      const now = new Date();
      let restaurantId = null;
      const orderItemsToCreate = [];
      let subtotalSum = 0;
      let finalTotalSum = 0;
      let discountTotalSum = 0;

      // Validate & lock items inside transaction
      for (const item of items) {
        const qty = parseInt(item.quantity, 10);
        if (isNaN(qty) || qty <= 0) {
          await t.rollback();
          return res.status(400).json({ success: false, message: 'Invalid item quantity specified.' });
        }

        // Lock row for update
        const listing = await FoodListing.findByPk(item.food_listing_id, {
          transaction: t,
          lock: t.LOCK ? t.LOCK.UPDATE : undefined,
        });

        if (!listing) {
          await t.rollback();
          return res.status(404).json({
            success: false,
            message: `Food listing #${item.food_listing_id} was not found.`,
          });
        }

        // Strict Expiry Revalidation
        const orderableCheck = FoodExpiryService.checkOrderable(listing, now);
        if (!orderableCheck.isOrderable) {
          await t.rollback();
          return res.status(400).json({
            success: false,
            message: `Cannot purchase "${listing.name}": ${orderableCheck.reason}. Expired surplus food cannot be ordered.`,
          });
        }

        // Strict Stock Check
        if (listing.available_quantity < qty) {
          await t.rollback();
          return res.status(400).json({
            success: false,
            message: `Insufficient quantity available for "${listing.name}". Available: ${listing.available_quantity}, requested: ${qty}.`,
          });
        }

        // Verify single restaurant per order
        if (!restaurantId) {
          restaurantId = listing.restaurant_id;
        } else if (restaurantId !== listing.restaurant_id) {
          await t.rollback();
          return res.status(400).json({
            success: false,
            message: 'All items in an order must be from the same restaurant.',
          });
        }

        // Update inventory atomically
        listing.available_quantity -= qty;
        if (listing.available_quantity === 0) {
          listing.listing_status = 'SOLD_OUT';
        }
        await listing.save({ transaction: t });

        // Calculate immutable prices
        const origUnit = parseFloat(listing.original_price);
        const discUnit = parseFloat(listing.discounted_price);
        const lineOriginal = Math.round(origUnit * qty * 100) / 100;
        const lineTotal = Math.round(discUnit * qty * 100) / 100;
        const lineSavings = Math.round((lineOriginal - lineTotal) * 100) / 100;

        subtotalSum += lineOriginal;
        finalTotalSum += lineTotal;
        discountTotalSum += lineSavings;

        orderItemsToCreate.push({
          food_listing_id: listing.id,
          food_name_snapshot: listing.name,
          quantity: qty,
          original_unit_price: origUnit,
          discounted_unit_price: discUnit,
          line_total: lineTotal,
          savings_total: lineSavings,
        });
      }

      // Generate human-friendly unique order number: SS-YYYYMMDD-XXXX
      const datePart = new Date().toISOString().slice(0, 10).replace(/-/g, '');
      const randomPart = Math.random().toString(36).substring(2, 6).toUpperCase();
      const orderNumber = `SS-${datePart}-${randomPart}`;

      // Create Order
      const newOrder = await Order.create(
        {
          order_number: orderNumber,
          customer_user_id: req.user.id,
          organisation_id: organisation_id || (req.user.organisation ? req.user.organisation.id : null),
          restaurant_id: restaurantId,
          order_type: order_type === 'BULK' ? 'BULK' : 'STANDARD',
          fulfillment_type: fulfillment_type === 'DELIVERY' ? 'DELIVERY' : 'PICKUP',
          subtotal: parseFloat(subtotalSum.toFixed(2)),
          discount_total: parseFloat(discountTotalSum.toFixed(2)),
          final_total: parseFloat(finalTotalSum.toFixed(2)),
          payment_status: 'COMPLETED',
          order_status: 'PENDING',
          pickup_time: pickup_time ? new Date(pickup_time) : null,
          delivery_address: fulfillment_type === 'DELIVERY' ? delivery_address : null,
          special_notes: special_notes || null,
        },
        { transaction: t }
      );

      // Create Order Items
      for (const oi of orderItemsToCreate) {
        oi.order_id = newOrder.id;
        await OrderItem.create(oi, { transaction: t });
      }

      // Create Payment Record (Simulated demonstration)
      await Payment.create(
        {
          order_id: newOrder.id,
          payment_reference: `SIM-PAY-${Date.now()}-${randomPart}`,
          payment_method: payment_method || 'SIMULATED_CARD',
          amount: newOrder.final_total,
          payment_status: 'COMPLETED',
        },
        { transaction: t }
      );

      await t.commit();

      // Notifications
      const restaurant = await Restaurant.findByPk(restaurantId);
      if (restaurant && restaurant.owner_user_id) {
        await NotificationService.send(
          restaurant.owner_user_id,
          'New Surplus Order Received!',
          `Order #${newOrder.order_number} for ₹${newOrder.final_total} is waiting for your confirmation.`,
          'NEW_ORDER'
        );
      }

      await NotificationService.send(
        req.user.id,
        'Order Confirmed!',
        `Your order #${newOrder.order_number} has been placed. You saved ₹${newOrder.discount_total}!`,
        'ORDER_UPDATE'
      );

      // Fetch completed order with items
      const fullOrder = await Order.findByPk(newOrder.id, {
        include: [
          { model: OrderItem, as: 'items' },
          { model: Restaurant, as: 'restaurant', attributes: ['id', 'name', 'address', 'phone'] },
          { model: Payment, as: 'payment' },
        ],
      });

      return res.status(201).json({
        success: true,
        message: 'Order created successfully. Surplus meals reserved!',
        order: fullOrder,
      });
    } catch (err) {
      await t.rollback();
      next(err);
    }
  }

  /**
   * Get orders placed by current user
   */
  static async getMyOrders(req, res, next) {
    try {
      const orders = await Order.findAll({
        where: { customer_user_id: req.user.id },
        include: [
          { model: OrderItem, as: 'items' },
          { model: Restaurant, as: 'restaurant', attributes: ['id', 'name', 'address', 'phone'] },
          { model: Payment, as: 'payment' },
        ],
        order: [['created_at', 'DESC']],
      });

      // Calculate personal impact
      const completedOrders = orders.filter((o) => o.order_status === 'COMPLETED');
      let personalSavings = 0;
      let mealsRescued = 0;

      completedOrders.forEach((o) => {
        personalSavings += parseFloat(o.discount_total || 0);
        o.items.forEach((item) => {
          mealsRescued += item.quantity;
        });
      });

      return res.json({
        success: true,
        orders,
        impact: {
          personal_savings: Math.round(personalSavings * 100) / 100,
          meals_rescued: mealsRescued,
          total_orders: orders.length,
        },
      });
    } catch (err) {
      next(err);
    }
  }

  /**
   * Get specific order details
   */
  static async getOrderById(req, res, next) {
    try {
      const { id } = req.params;
      const order = await Order.findByPk(id, {
        include: [
          { model: OrderItem, as: 'items' },
          { model: Restaurant, as: 'restaurant' },
          { model: User, as: 'customer', attributes: ['id', 'name', 'email', 'phone'] },
          { model: Payment, as: 'payment' },
        ],
      });

      if (!order) {
        return res.status(404).json({ success: false, message: 'Order not found.' });
      }

      // Check authorization (customer, restaurant owner, admin)
      const isCustomer = order.customer_user_id === req.user.id;
      const isRestaurantOwner = order.restaurant && order.restaurant.owner_user_id === req.user.id;
      const isAdmin = req.user.role === 'ADMIN';

      if (!isCustomer && !isRestaurantOwner && !isAdmin) {
        return res.status(403).json({ success: false, message: 'Unauthorized to view this order.' });
      }

      return res.json({ success: true, order });
    } catch (err) {
      next(err);
    }
  }

  /**
   * Update order status (Restaurant staff or Admin)
   */
  static async updateOrderStatus(req, res, next) {
    try {
      const { id } = req.params;
      const { status } = req.body;

      const allowedStatuses = [
        'PENDING',
        'CONFIRMED',
        'PREPARING_FOR_COLLECTION',
        'READY_FOR_PICKUP',
        'COMPLETED',
        'CANCELLED',
      ];

      if (!allowedStatuses.includes(status)) {
        return res.status(400).json({ success: false, message: 'Invalid order status transition.' });
      }

      const order = await Order.findByPk(id, {
        include: [
          { model: Restaurant, as: 'restaurant' },
          { model: OrderItem, as: 'items' },
        ],
      });

      if (!order) {
        return res.status(404).json({ success: false, message: 'Order not found.' });
      }

      // Verify permissions
      const isRestaurantOwner = order.restaurant && order.restaurant.owner_user_id === req.user.id;
      const isAdmin = req.user.role === 'ADMIN';

      if (!isRestaurantOwner && !isAdmin) {
        return res.status(403).json({ success: false, message: 'Unauthorized to update this order status.' });
      }

      const oldStatus = order.order_status;
      order.order_status = status;
      await order.save();

      // If marked COMPLETED, generate FoodRescueRecord
      if (status === 'COMPLETED' && oldStatus !== 'COMPLETED') {
        const totalPortions = order.items.reduce((sum, item) => sum + item.quantity, 0);
        await FoodRescueRecord.create({
          order_id: order.id,
          restaurant_id: order.restaurant_id,
          portions_rescued: totalPortions,
          food_weight_kg: Math.round(totalPortions * 0.45 * 100) / 100,
          savings_amount: order.discount_total,
        });

        await NotificationService.send(
          order.customer_user_id,
          'Order Completed!',
          `Your order #${order.order_number} has been collected. Thank you for rescuing food!`,
          'ORDER_UPDATE'
        );
      } else if (status === 'READY_FOR_PICKUP') {
        await NotificationService.send(
          order.customer_user_id,
          'Order Ready for Pickup!',
          `Your surplus food order #${order.order_number} is ready for collection at ${order.restaurant.name}.`,
          'ORDER_UPDATE'
        );
      } else if (status === 'CONFIRMED') {
        await NotificationService.send(
          order.customer_user_id,
          'Order Confirmed by Restaurant',
          `Order #${order.order_number} has been accepted and is being prepared.`,
          'ORDER_UPDATE'
        );
      }

      return res.json({
        success: true,
        message: `Order status updated to ${status}.`,
        order,
      });
    } catch (err) {
      next(err);
    }
  }

  /**
   * Cancel an order according to policy and release stock only if eligible
   */
  static async cancelOrder(req, res, next) {
    const t = await sequelize.transaction();
    try {
      const { id } = req.params;
      const order = await Order.findByPk(id, {
        include: [
          { model: OrderItem, as: 'items' },
          { model: Restaurant, as: 'restaurant' },
        ],
        transaction: t,
      });

      if (!order) {
        await t.rollback();
        return res.status(404).json({ success: false, message: 'Order not found.' });
      }

      const isCustomer = order.customer_user_id === req.user.id;
      const isRestaurantOwner = order.restaurant && order.restaurant.owner_user_id === req.user.id;
      const isAdmin = req.user.role === 'ADMIN';

      if (!isCustomer && !isRestaurantOwner && !isAdmin) {
        await t.rollback();
        return res.status(403).json({ success: false, message: 'Unauthorized to cancel this order.' });
      }

      // Cancellation policy: Only PENDING or CONFIRMED orders can be cancelled
      if (!['PENDING', 'CONFIRMED'].includes(order.order_status)) {
        await t.rollback();
        return res.status(400).json({
          success: false,
          message: `Cannot cancel an order in status '${order.order_status}'.`,
        });
      }

      order.order_status = 'CANCELLED';
      await order.save({ transaction: t });

      // Rule: Release reserved stock only when the listing remains orderable and not expired!
      const now = new Date();
      for (const item of order.items) {
        const listing = await FoodListing.findByPk(item.food_listing_id, { transaction: t });
        if (listing) {
          const check = FoodExpiryService.checkOrderable(listing, now);
          // If still within valid 12h/collection window, return inventory
          if (check.isOrderable || listing.listing_status === 'SOLD_OUT') {
            if (new Date(listing.expires_at) > now && new Date(listing.collection_deadline) > now) {
              listing.available_quantity += item.quantity;
              if (listing.listing_status === 'SOLD_OUT') {
                listing.listing_status = 'AVAILABLE';
              }
              await listing.save({ transaction: t });
            }
          }
        }
      }

      await t.commit();

      // Notifications
      if (isCustomer && order.restaurant && order.restaurant.owner_user_id) {
        await NotificationService.send(
          order.restaurant.owner_user_id,
          'Order Cancelled by Customer',
          `Order #${order.order_number} was cancelled by the customer.`,
          'ORDER_UPDATE'
        );
      } else if (!isCustomer) {
        await NotificationService.send(
          order.customer_user_id,
          'Order Cancelled',
          `Order #${order.order_number} has been cancelled.`,
          'ORDER_UPDATE'
        );
      }

      return res.json({
        success: true,
        message: 'Order cancelled successfully and eligible stock released.',
      });
    } catch (err) {
      await t.rollback();
      next(err);
    }
  }
}

module.exports = OrderController;

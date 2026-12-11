const { Op } = require('sequelize');
const { FoodListing, FoodCategory, Restaurant, User, UnsafeFoodReport } = require('../models');
const PricingService = require('../services/pricingService');
const FoodExpiryService = require('../services/foodExpiryService');

class FoodController {
  /**
   * Browse available food listings with dynamic filtering, searching, and sorting.
   */
  static async getListings(req, res, next) {
    try {
      const {
        search,
        category_id,
        dietary_type,
        max_price,
        restaurant_id,
        sort = 'expiry_asc',
        bulk_only,
        limit = 50,
        offset = 0,
      } = req.query;

      const now = new Date();

      // Enforce active & unexpired items on the backend
      const whereClause = {
        listing_status: 'AVAILABLE',
        available_quantity: { [Op.gt]: 0 },
        expires_at: { [Op.gt]: now },
        collection_deadline: { [Op.gt]: now },
      };

      if (search) {
        whereClause[Op.or] = [
          { name: { [Op.like]: `%${search}%` } },
          { description: { [Op.like]: `%${search}%` } },
        ];
      }

      if (category_id) {
        whereClause.category_id = category_id;
      }

      if (dietary_type && ['VEG', 'NON_VEG', 'VEGAN'].includes(dietary_type.toUpperCase())) {
        whereClause.dietary_type = dietary_type.toUpperCase();
      }

      if (max_price) {
        whereClause.discounted_price = { [Op.lte]: parseFloat(max_price) };
      }

      if (restaurant_id) {
        whereClause.restaurant_id = restaurant_id;
      }

      if (bulk_only === 'true' || bulk_only === true) {
        whereClause.is_bulk_available = true;
        whereClause.available_quantity = { [Op.gte]: 10 }; // Minimum threshold for bulk
      }

      // Sorting strategy
      let orderClause = [['collection_deadline', 'ASC']];
      if (sort === 'newest') {
        orderClause = [['created_at', 'DESC']];
      } else if (sort === 'price_asc') {
        orderClause = [['discounted_price', 'ASC']];
      } else if (sort === 'savings_desc') {
        orderClause = [['original_price', 'DESC']];
      } else if (sort === 'expiry_asc') {
        orderClause = [['collection_deadline', 'ASC']];
      }

      const { count, rows } = await FoodListing.findAndCountAll({
        where: whereClause,
        include: [
          {
            model: Restaurant,
            as: 'restaurant',
            attributes: ['id', 'name', 'address', 'phone', 'allows_delivery', 'fssai_license'],
            where: { approval_status: 'APPROVED' },
          },
          {
            model: FoodCategory,
            as: 'category',
            attributes: ['id', 'name'],
          },
        ],
        order: orderClause,
        limit: parseInt(limit, 10),
        offset: parseInt(offset, 10),
      });

      // Augment each listing with server-calculated deadline and remaining time
      const enrichedListings = rows.map((listing) => {
        const json = listing.toJSON();
        const check = FoodExpiryService.checkOrderable(listing, now);
        json.is_orderable = check.isOrderable;
        json.time_remaining_ms = check.timeRemainingMs;
        json.effective_deadline = check.effectiveDeadline;
        return json;
      });

      return res.json({
        success: true,
        total: count,
        server_time: now.toISOString(),
        listings: enrichedListings,
      });
    } catch (err) {
      next(err);
    }
  }

  /**
   * Get specific food listing by ID
   */
  static async getListingById(req, res, next) {
    try {
      const { id } = req.params;
      const listing = await FoodListing.findByPk(id, {
        include: [
          {
            model: Restaurant,
            as: 'restaurant',
            attributes: ['id', 'name', 'description', 'address', 'phone', 'allows_delivery', 'fssai_license'],
          },
          {
            model: FoodCategory,
            as: 'category',
            attributes: ['id', 'name', 'description'],
          },
        ],
      });

      if (!listing) {
        return res.status(404).json({
          success: false,
          message: 'Food listing not found.',
        });
      }

      const now = new Date();
      const check = FoodExpiryService.checkOrderable(listing, now);
      const json = listing.toJSON();
      json.is_orderable = check.isOrderable;
      json.orderable_reason = check.reason || null;
      json.time_remaining_ms = check.timeRemainingMs;
      json.effective_deadline = check.effectiveDeadline || listing.collection_deadline;
      json.server_time = now.toISOString();

      return res.json({
        success: true,
        listing: json,
      });
    } catch (err) {
      next(err);
    }
  }

  /**
   * Create a new food listing.
   * Enforces 50% automatic discount and 12-hour age limit.
   */
  static async createListing(req, res, next) {
    try {
      const restaurant = await Restaurant.findOne({
        where: { owner_user_id: req.user.id },
      });

      if (!restaurant) {
        return res.status(403).json({
          success: false,
          message: 'You must have a registered restaurant profile to list surplus food.',
        });
      }

      if (restaurant.approval_status !== 'APPROVED') {
        return res.status(403).json({
          success: false,
          message: 'Your restaurant registration is currently pending admin approval.',
        });
      }

      const {
        name,
        description,
        category_id,
        original_price,
        quantity,
        prepared_at,
        collection_deadline,
        storage_information,
        allergen_information,
        dietary_type = 'VEG',
        pickup_instructions,
        is_bulk_available = true,
      } = req.body;

      if (!name || !category_id || !original_price || !quantity || !prepared_at || !collection_deadline) {
        return res.status(400).json({
          success: false,
          message: 'Required fields missing: name, category, original price, quantity, preparation time, and collection deadline.',
        });
      }

      const initialQuantity = parseInt(quantity, 10);
      if (isNaN(initialQuantity) || initialQuantity <= 0) {
        return res.status(400).json({
          success: false,
          message: 'Quantity must be a positive integer.',
        });
      }

      // Mandatory 50% discount enforcement
      let priceData;
      try {
        priceData = PricingService.calculateSurplusPrice(original_price);
      } catch (priceErr) {
        return res.status(400).json({ success: false, message: priceErr.message });
      }

      // Mandatory 12-hour limit enforcement & deadline validation
      const validation = FoodExpiryService.validateListingTimestamps(prepared_at, collection_deadline);
      if (!validation.valid) {
        return res.status(400).json({
          success: false,
          message: validation.message,
        });
      }

      let imageUrl = null;
      if (req.file) {
        imageUrl = `/uploads/${req.file.filename}`;
      } else if (req.body.image_url) {
        imageUrl = req.body.image_url;
      }

      const listing = await FoodListing.create({
        restaurant_id: restaurant.id,
        category_id: parseInt(category_id, 10),
        name: name.trim(),
        description: description ? description.trim() : null,
        image_url: imageUrl,
        original_price: priceData.originalPrice,
        discounted_price: priceData.discountedPrice,
        discount_percentage: priceData.discountPercentage,
        initial_quantity: initialQuantity,
        available_quantity: initialQuantity,
        reserved_quantity: 0,
        prepared_at: new Date(prepared_at),
        listed_at: new Date(),
        collection_deadline: new Date(collection_deadline),
        expires_at: validation.expiresAt,
        storage_information: storage_information ? storage_information.trim() : null,
        allergen_information: allergen_information ? allergen_information.trim() : null,
        dietary_type: ['VEG', 'NON_VEG', 'VEGAN'].includes(dietary_type) ? dietary_type : 'VEG',
        pickup_instructions: pickup_instructions ? pickup_instructions.trim() : null,
        is_bulk_available: is_bulk_available === 'true' || is_bulk_available === true,
        listing_status: 'AVAILABLE',
      });

      return res.status(201).json({
        success: true,
        message: 'Surplus food listed successfully with mandatory 50% discount applied.',
        listing,
      });
    } catch (err) {
      next(err);
    }
  }

  /**
   * Update existing food listing
   */
  static async updateListing(req, res, next) {
    try {
      const { id } = req.params;
      const listing = await FoodListing.findByPk(id, {
        include: [{ model: Restaurant, as: 'restaurant' }],
      });

      if (!listing) {
        return res.status(404).json({ success: false, message: 'Food listing not found.' });
      }

      // Authorize owner or admin
      if (req.user.role !== 'ADMIN') {
        const restaurant = await Restaurant.findOne({ where: { owner_user_id: req.user.id } });
        if (!restaurant || listing.restaurant_id !== restaurant.id) {
          return res.status(403).json({ success: false, message: 'Unauthorized to modify this listing.' });
        }
      }

      // Rule: Do not allow expired listings to be made active again
      if (listing.listing_status === 'EXPIRED') {
        return res.status(400).json({
          success: false,
          message: 'Expired listings cannot be edited or reactivated. Please create a new listing with fresh food.',
        });
      }

      const {
        name,
        description,
        available_quantity,
        storage_information,
        allergen_information,
        pickup_instructions,
        listing_status,
      } = req.body;

      if (name) listing.name = name.trim();
      if (description !== undefined) listing.description = description;
      if (available_quantity !== undefined) {
        const qty = parseInt(available_quantity, 10);
        if (qty < 0) return res.status(400).json({ success: false, message: 'Quantity cannot be negative.' });
        listing.available_quantity = qty;
        if (qty === 0) listing.listing_status = 'SOLD_OUT';
      }

      if (storage_information !== undefined) listing.storage_information = storage_information;
      if (allergen_information !== undefined) listing.allergen_information = allergen_information;
      if (pickup_instructions !== undefined) listing.pickup_instructions = pickup_instructions;

      if (listing_status && ['AVAILABLE', 'SOLD_OUT', 'DISABLED'].includes(listing_status)) {
        // Only allow status changes that don't reactivate expired items
        if (listing.isExpired()) {
          return res.status(400).json({ success: false, message: 'Cannot mark expired food as available.' });
        }
        listing.listing_status = listing_status;
      }

      if (req.file) {
        listing.image_url = `/uploads/${req.file.filename}`;
      }

      await listing.save();

      return res.json({
        success: true,
        message: 'Food listing updated successfully.',
        listing,
      });
    } catch (err) {
      next(err);
    }
  }

  /**
   * Delete or mark listing as disabled
   */
  static async deleteListing(req, res, next) {
    try {
      const { id } = req.params;
      const listing = await FoodListing.findByPk(id);
      if (!listing) {
        return res.status(404).json({ success: false, message: 'Food listing not found.' });
      }

      if (req.user.role !== 'ADMIN') {
        const restaurant = await Restaurant.findOne({ where: { owner_user_id: req.user.id } });
        if (!restaurant || listing.restaurant_id !== restaurant.id) {
          return res.status(403).json({ success: false, message: 'Unauthorized.' });
        }
      }

      listing.listing_status = 'DISABLED';
      await listing.save();

      return res.json({
        success: true,
        message: 'Food listing removed from active marketplace.',
      });
    } catch (err) {
      next(err);
    }
  }

  /**
   * List all food categories
   */
  static async getCategories(req, res, next) {
    try {
      const categories = await FoodCategory.findAll({
        order: [['name', 'ASC']],
      });
      return res.json({
        success: true,
        categories,
      });
    } catch (err) {
      next(err);
    }
  }

  /**
   * Report unsafe food
   */
  static async reportUnsafeFood(req, res, next) {
    try {
      const { id } = req.params;
      const { reason, details } = req.body;

      if (!reason) {
        return res.status(400).json({ success: false, message: 'Report reason is required.' });
      }

      const listing = await FoodListing.findByPk(id);
      if (!listing) {
        return res.status(404).json({ success: false, message: 'Food listing not found.' });
      }

      const report = await UnsafeFoodReport.create({
        reporter_user_id: req.user.id,
        food_listing_id: listing.id,
        restaurant_id: listing.restaurant_id,
        reason,
        details: details || null,
        status: 'PENDING',
      });

      return res.status(201).json({
        success: true,
        message: 'Safety report submitted. Our safety team will review it immediately.',
        report,
      });
    } catch (err) {
      next(err);
    }
  }
}

module.exports = FoodController;

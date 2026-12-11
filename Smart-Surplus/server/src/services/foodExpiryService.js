const { Op } = require('sequelize');
const config = require('../config/config');

/**
 * Service to calculate, validate, and enforce the mandatory 12-hour food age limit
 * and earliest collection/safety deadlines.
 */
class FoodExpiryService {
  /**
   * Calculates the 12-hour maximum expiry timestamp from prepared_at.
   * @param {Date|string} preparedAt
   * @returns {Date}
   */
  static calculate12HourExpiry(preparedAt) {
    const prepDate = new Date(preparedAt);
    if (isNaN(prepDate.getTime())) {
      throw new Error('Invalid preparation timestamp provided');
    }
    const maxAgeHours = config.maxFoodAgeHours || 12;
    return new Date(prepDate.getTime() + maxAgeHours * 60 * 60 * 1000);
  }

  /**
   * Determines the effective ordering deadline:
   * Earliest of (prepared_at + 12h, configured collection deadline).
   * @param {Date|string} preparedAt
   * @param {Date|string} collectionDeadline
   * @returns {{ expiresAt: Date, effectiveDeadline: Date }}
   */
  static calculateDeadlines(preparedAt, collectionDeadline) {
    const expiresAt = this.calculate12HourExpiry(preparedAt);
    const configuredCollection = new Date(collectionDeadline);

    if (isNaN(configuredCollection.getTime())) {
      throw new Error('Invalid collection deadline timestamp provided');
    }

    // Effective deadline is the earliest of the 12h expiry and configured collection deadline
    const effectiveDeadlineMs = Math.min(expiresAt.getTime(), configuredCollection.getTime());
    const effectiveDeadline = new Date(effectiveDeadlineMs);

    return {
      expiresAt,
      effectiveDeadline,
    };
  }

  /**
   * Validates timestamps for creating/updating a listing.
   * @param {Date|string} preparedAt
   * @param {Date|string} collectionDeadline
   * @param {Date} [now=new Date()]
   */
  static validateListingTimestamps(preparedAt, collectionDeadline, now = new Date()) {
    const prepDate = new Date(preparedAt);
    const collDate = new Date(collectionDeadline);

    if (isNaN(prepDate.getTime())) {
      return { valid: false, message: 'Invalid food preparation timestamp' };
    }
    if (isNaN(collDate.getTime())) {
      return { valid: false, message: 'Invalid collection deadline timestamp' };
    }

    // Prepared time cannot be substantially in the future (allow 5 min clock drift)
    if (prepDate.getTime() > now.getTime() + 5 * 60 * 1000) {
      return { valid: false, message: 'Preparation timestamp cannot be in the future' };
    }

    const { expiresAt, effectiveDeadline } = this.calculateDeadlines(prepDate, collDate);

    // 12-hour limit check
    if (now.getTime() >= expiresAt.getTime()) {
      return {
        valid: false,
        message: 'Food has already exceeded the maximum 12-hour platform age limit from preparation time.',
      };
    }

    // Collection deadline cannot be in the past
    if (collDate.getTime() <= now.getTime()) {
      return {
        valid: false,
        message: 'Collection deadline must be in the future.',
      };
    }

    // Collection deadline cannot exceed the 12-hour safety window
    if (collDate.getTime() > expiresAt.getTime()) {
      return {
        valid: false,
        message: `Collection deadline cannot exceed the 12-hour maximum food age window (${expiresAt.toISOString()}).`,
      };
    }

    return {
      valid: true,
      expiresAt,
      effectiveDeadline,
    };
  }

  /**
   * Verifies if a food listing is currently orderable based on server time.
   * @param {object} listing - Sequelize FoodListing instance or plain object
   * @param {Date} [now=new Date()]
   * @returns {{ isOrderable: boolean, reason?: string, timeRemainingMs: number }}
   */
  static checkOrderable(listing, now = new Date()) {
    if (!listing) {
      return { isOrderable: false, reason: 'Food listing not found', timeRemainingMs: 0 };
    }

    if (listing.listing_status === 'EXPIRED') {
      return { isOrderable: false, reason: 'Food listing has expired', timeRemainingMs: 0 };
    }

    if (listing.listing_status === 'DISABLED') {
      return { isOrderable: false, reason: 'Food listing is currently disabled by administrator', timeRemainingMs: 0 };
    }

    if (listing.listing_status === 'SOLD_OUT' || listing.available_quantity <= 0) {
      return { isOrderable: false, reason: 'Food listing is sold out', timeRemainingMs: 0 };
    }

    const expiresAtMs = new Date(listing.expires_at).getTime();
    const collectionMs = new Date(listing.collection_deadline).getTime();
    const effectiveDeadlineMs = Math.min(expiresAtMs, collectionMs);
    const nowMs = now.getTime();

    if (nowMs >= effectiveDeadlineMs) {
      return {
        isOrderable: false,
        reason: 'Ordering deadline or 12-hour safety window has passed',
        timeRemainingMs: 0,
      };
    }

    return {
      isOrderable: true,
      timeRemainingMs: effectiveDeadlineMs - nowMs,
      effectiveDeadline: new Date(effectiveDeadlineMs),
    };
  }

  /**
   * Periodic background routine to find and mark expired listings.
   * @param {object} models
   */
  static async markExpiredListings(models) {
    const now = new Date();
    const { FoodListing, Notification, Restaurant } = models;

    try {
      // Find listings that are still marked AVAILABLE but whose deadline has passed
      const expiredCandidates = await FoodListing.findAll({
        where: {
          listing_status: {
            [Op.in]: ['AVAILABLE', 'RESERVED'],
          },
          [Op.or]: [
            { expires_at: { [Op.lte]: now } },
            { collection_deadline: { [Op.lte]: now } },
          ],
        },
        include: [{ model: Restaurant, as: 'restaurant' }],
      });

      if (expiredCandidates.length === 0) {
        return 0;
      }

      let updatedCount = 0;
      for (const listing of expiredCandidates) {
        listing.listing_status = 'EXPIRED';
        await listing.save();
        updatedCount++;

        // Notify restaurant owner
        if (listing.restaurant && listing.restaurant.owner_user_id) {
          await Notification.create({
            user_id: listing.restaurant.owner_user_id,
            title: 'Food Listing Expired',
            message: `Your surplus listing "${listing.name}" has reached its 12-hour/collection deadline and has been marked EXPIRED.`,
            notification_type: 'LISTING_EXPIRED',
          }).catch((err) => console.error('Notification error:', err.message));
        }
      }

      console.log(`[ExpiryJob] Evaluated listings: marked ${updatedCount} expired at ${now.toISOString()}`);
      return updatedCount;
    } catch (error) {
      console.error('[ExpiryJob] Error running markExpiredListings:', error.message);
      return 0;
    }
  }
}

module.exports = FoodExpiryService;

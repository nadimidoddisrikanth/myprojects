const config = require('../config/config');

/**
 * Service to enforce the mandatory 50% discount and calculate monetary values accurately.
 */
class PricingService {
  /**
   * Calculates the mandatory 50% surplus discounted price and savings.
   * @param {number|string} originalPrice
   * @returns {{ originalPrice: number, discountedPrice: number, discountPercentage: number, savings: number }}
   */
  static calculateSurplusPrice(originalPrice) {
    const orig = parseFloat(originalPrice);
    if (isNaN(orig) || orig <= 0) {
      throw new Error('Original price must be a positive number');
    }

    const discountPercentage = config.mandatoryDiscountPercent || 50;
    // Calculate discounted price: original * 0.50
    const discounted = Math.round(orig * (1 - discountPercentage / 100) * 100) / 100;
    const savings = Math.round((orig - discounted) * 100) / 100;

    return {
      originalPrice: parseFloat(orig.toFixed(2)),
      discountedPrice: parseFloat(discounted.toFixed(2)),
      discountPercentage,
      savings: parseFloat(savings.toFixed(2)),
    };
  }

  /**
   * Revalidates and computes cart / order totals strictly from server database items.
   * Never trusts client-supplied prices.
   * @param {Array<{ foodListing: object, quantity: number }>} items
   */
  static computeOrderTotals(items) {
    let subtotal = 0; // Sum of original prices
    let finalTotal = 0; // Sum of discounted prices
    let discountTotal = 0; // Sum of savings

    const calculatedItems = items.map((item) => {
      const origUnit = parseFloat(item.foodListing.original_price);
      const discUnit = parseFloat(item.foodListing.discounted_price);
      const qty = parseInt(item.quantity, 10);

      const lineOriginal = Math.round(origUnit * qty * 100) / 100;
      const lineTotal = Math.round(discUnit * qty * 100) / 100;
      const lineSavings = Math.round((lineOriginal - lineTotal) * 100) / 100;

      subtotal += lineOriginal;
      finalTotal += lineTotal;
      discountTotal += lineSavings;

      return {
        food_listing_id: item.foodListing.id,
        food_name_snapshot: item.foodListing.name,
        quantity: qty,
        original_unit_price: origUnit,
        discounted_unit_price: discUnit,
        line_total: lineTotal,
        savings_total: lineSavings,
      };
    });

    return {
      subtotal: parseFloat(subtotal.toFixed(2)),
      finalTotal: parseFloat(finalTotal.toFixed(2)),
      discountTotal: parseFloat(discountTotal.toFixed(2)),
      items: calculatedItems,
    };
  }
}

module.exports = PricingService;

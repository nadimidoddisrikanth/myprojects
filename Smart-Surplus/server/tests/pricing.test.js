const PricingService = require('../src/services/pricingService');

describe('Mandatory 50% Discount System (PricingService)', () => {
  test('accurately calculates 50% discounted price and customer savings for whole numbers', () => {
    const result = PricingService.calculateSurplusPrice(200);
    expect(result.originalPrice).toBe(200);
    expect(result.discountPercentage).toBe(50);
    expect(result.discountedPrice).toBe(100);
    expect(result.savings).toBe(100);
  });

  test('accurately calculates 50% discounted price with decimal precision', () => {
    const result = PricingService.calculateSurplusPrice(175.50);
    expect(result.originalPrice).toBe(175.50);
    expect(result.discountPercentage).toBe(50);
    expect(result.discountedPrice).toBe(87.75);
    expect(result.savings).toBe(87.75);
  });

  test('rejects negative or zero original prices', () => {
    expect(() => PricingService.calculateSurplusPrice(0)).toThrow('Original price must be a positive number');
    expect(() => PricingService.calculateSurplusPrice(-50)).toThrow('Original price must be a positive number');
  });

  test('computes order totals and immutable item snapshots strictly on server', () => {
    const mockItems = [
      {
        foodListing: {
          id: 1,
          name: 'Veg Biryani',
          original_price: 200.0,
          discounted_price: 100.0,
        },
        quantity: 2,
      },
      {
        foodListing: {
          id: 2,
          name: 'Paneer Gravy',
          original_price: 180.0,
          discounted_price: 90.0,
        },
        quantity: 1,
      },
    ];

    const totals = PricingService.computeOrderTotals(mockItems);
    expect(totals.subtotal).toBe(580.0); // (200*2) + (180*1)
    expect(totals.finalTotal).toBe(290.0); // (100*2) + (90*1)
    expect(totals.discountTotal).toBe(290.0); // savings: 580 - 290
    expect(totals.items.length).toBe(2);
    expect(totals.items[0].savings_total).toBe(200.0);
    expect(totals.items[1].savings_total).toBe(90.0);
  });
});

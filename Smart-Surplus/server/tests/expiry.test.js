const FoodExpiryService = require('../src/services/foodExpiryService');

describe('Mandatory 12-Hour Food Age Limit & Deadlines (FoodExpiryService)', () => {
  const baseNow = new Date('2026-10-09T12:00:00Z');

  test('calculates 12-hour expiry as exactly prepared_at + 12 hours', () => {
    const preparedAt = new Date('2026-10-09T08:00:00Z');
    const expiry = FoodExpiryService.calculate12HourExpiry(preparedAt);
    expect(expiry.toISOString()).toBe('2026-10-09T20:00:00.000Z');
  });

  test('effective deadline is earliest of 12-hour expiry and configured collection deadline', () => {
    const preparedAt = new Date('2026-10-09T08:00:00Z'); // expires at 20:00:00Z
    const collectionDeadline = new Date('2026-10-09T18:00:00Z'); // earlier than 20:00:00Z

    const { expiresAt, effectiveDeadline } = FoodExpiryService.calculateDeadlines(preparedAt, collectionDeadline);
    expect(expiresAt.toISOString()).toBe('2026-10-09T20:00:00.000Z');
    expect(effectiveDeadline.toISOString()).toBe('2026-10-09T18:00:00.000Z');
  });

  test('rejects food creation if prepared_at + 12 hours has already elapsed', () => {
    const preparedAt = new Date('2026-10-08T22:00:00Z'); // 14 hours before baseNow
    const collectionDeadline = new Date('2026-10-09T14:00:00Z');

    const result = FoodExpiryService.validateListingTimestamps(preparedAt, collectionDeadline, baseNow);
    expect(result.valid).toBe(false);
    expect(result.message).toContain('exceeded the maximum 12-hour platform age limit');
  });

  test('rejects food creation if collection deadline attempts to exceed the 12-hour maximum window', () => {
    const preparedAt = new Date('2026-10-09T10:00:00Z'); // 12h expiry is 22:00:00Z
    const collectionDeadline = new Date('2026-10-09T23:30:00Z'); // Attempting 13.5 hours!

    const result = FoodExpiryService.validateListingTimestamps(preparedAt, collectionDeadline, baseNow);
    expect(result.valid).toBe(false);
    expect(result.message).toContain('cannot exceed the 12-hour maximum food age window');
  });

  test('checkOrderable blocks ordering when server time exceeds earliest deadline', () => {
    const listing = {
      name: 'Paneer Tikka',
      listing_status: 'AVAILABLE',
      available_quantity: 10,
      prepared_at: new Date('2026-10-09T04:00:00Z'),
      expires_at: new Date('2026-10-09T16:00:00Z'),
      collection_deadline: new Date('2026-10-09T11:00:00Z'), // Past! (current is 12:00:00Z)
    };

    const check = FoodExpiryService.checkOrderable(listing, baseNow);
    expect(check.isOrderable).toBe(false);
    expect(check.reason).toContain('deadline or 12-hour safety window has passed');
  });

  test('checkOrderable allows ordering when within valid window', () => {
    const listing = {
      name: 'Paneer Tikka',
      listing_status: 'AVAILABLE',
      available_quantity: 10,
      prepared_at: new Date('2026-10-09T08:00:00Z'),
      expires_at: new Date('2026-10-09T20:00:00Z'),
      collection_deadline: new Date('2026-10-09T15:00:00Z'), // 3 hours remaining
    };

    const check = FoodExpiryService.checkOrderable(listing, baseNow);
    expect(check.isOrderable).toBe(true);
    expect(check.timeRemainingMs).toBe(3 * 60 * 60 * 1000);
  });
});

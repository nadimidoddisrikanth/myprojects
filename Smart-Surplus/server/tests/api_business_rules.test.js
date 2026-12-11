const request = require('supertest');
const app = require('../src/app');
const { connectDB, sequelize, User, FoodListing, Restaurant, FoodCategory, Order } = require('../src/models');
const seedDatabase = require('../src/seeders/seed');

describe('End-to-End API Business Rules & Security Tests', () => {
  let customerToken;
  let restaurantToken;
  let adminToken;
  let availableListing;
  let expiredListing;

  beforeAll(async () => {
    await connectDB();
    await seedDatabase();

    // Login Admin
    const adminRes = await request(app)
      .post('/api/auth/login')
      .send({ email: 'nadimidoddisrikanthsrikanth@gmail.com', password: 'Password123!' });
    adminToken = adminRes.body.token;

    // Login Restaurant
    const restRes = await request(app)
      .post('/api/auth/login')
      .send({ email: 'restaurant@greenleaf.com', password: 'Password123!' });
    restaurantToken = restRes.body.token;

    // Login Customer
    const custRes = await request(app)
      .post('/api/auth/login')
      .send({ email: 'customer@gmail.com', password: 'Password123!' });
    customerToken = custRes.body.token;

    // Fetch listings
    availableListing = await FoodListing.findOne({ where: { name: 'Hyderabadi Vegetable Dum Biryani' } });
    expiredListing = await FoodListing.findOne({ where: { listing_status: 'EXPIRED' } });
  });

  afterAll(async () => {
    // Keep connection clean
  });

  test('Public registration prohibits selecting ADMIN role', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({
        name: 'Hacker Joe',
        email: 'hacker@example.com',
        password: 'Password123!',
        role: 'ADMIN',
      });
    expect(res.status).toBe(403);
    expect(res.body.success).toBe(false);
  });

  test('Customer cannot access Admin dashboard (RBAC protection)', async () => {
    const res = await request(app)
      .get('/api/admin/dashboard')
      .set('Authorization', `Bearer ${customerToken}`);
    expect(res.status).toBe(403);
    expect(res.body.success).toBe(false);
  });

  test('Admin can access Admin dashboard', async () => {
    const res = await request(app)
      .get('/api/admin/dashboard')
      .set('Authorization', `Bearer ${adminToken}`);
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.metrics.total_users).toBeGreaterThan(0);
  });

  test('Surplus listings enforce 50% discount and hide expired listings from general browse', async () => {
    const res = await request(app).get('/api/food');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);

    // Expired demo item must not appear in active search results
    const foundExpired = res.body.listings.some((l) => l.name.includes('Expired Demo Item'));
    expect(foundExpired).toBe(false);

    // All active items must have 50% discount
    res.body.listings.forEach((item) => {
      expect(parseFloat(item.discounted_price)).toBe(Math.round(parseFloat(item.original_price) * 0.5 * 100) / 100);
    });
  });

  test('Direct API checkout strictly blocks purchasing expired food', async () => {
    const res = await request(app)
      .post('/api/orders')
      .set('Authorization', `Bearer ${customerToken}`)
      .send({
        items: [{ food_listing_id: expiredListing.id, quantity: 1 }],
        fulfillment_type: 'PICKUP',
      });

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.message).toContain('Expired surplus food cannot be ordered');
  });

  test('Customer checkout decrements inventory atomically and creates order records', async () => {
    const initialQty = availableListing.available_quantity;
    const purchaseQty = 2;

    const res = await request(app)
      .post('/api/orders')
      .set('Authorization', `Bearer ${customerToken}`)
      .send({
        items: [{ food_listing_id: availableListing.id, quantity: purchaseQty }],
        fulfillment_type: 'PICKUP',
      });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.order.order_number).toBeDefined();
    expect(res.body.order.items.length).toBe(1);

    // Verify stock was reduced in DB
    const refreshed = await FoodListing.findByPk(availableListing.id);
    expect(refreshed.available_quantity).toBe(initialQty - purchaseQty);
  });

  test('Prevents overselling when order quantity exceeds available stock', async () => {
    const currentListing = await FoodListing.findByPk(availableListing.id);
    const excessiveQty = currentListing.available_quantity + 50;

    const res = await request(app)
      .post('/api/orders')
      .set('Authorization', `Bearer ${customerToken}`)
      .send({
        items: [{ food_listing_id: currentListing.id, quantity: excessiveQty }],
        fulfillment_type: 'PICKUP',
      });

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.message).toContain('Insufficient quantity available');
  });

  test('Customer order cancellation releases stock back to active inventory', async () => {
    // 1. Create order for 1 portion
    const orderRes = await request(app)
      .post('/api/orders')
      .set('Authorization', `Bearer ${customerToken}`)
      .send({
        items: [{ food_listing_id: availableListing.id, quantity: 1 }],
        fulfillment_type: 'PICKUP',
      });
    const orderId = orderRes.body.order.id;

    const qtyAfterOrder = (await FoodListing.findByPk(availableListing.id)).available_quantity;

    // 2. Cancel order
    const cancelRes = await request(app)
      .post(`/api/orders/${orderId}/cancel`)
      .set('Authorization', `Bearer ${customerToken}`);

    expect(cancelRes.status).toBe(200);
    expect(cancelRes.body.success).toBe(true);

    // 3. Verify stock returned
    const qtyAfterCancel = (await FoodListing.findByPk(availableListing.id)).available_quantity;
    expect(qtyAfterCancel).toBe(qtyAfterOrder + 1);
  });
});

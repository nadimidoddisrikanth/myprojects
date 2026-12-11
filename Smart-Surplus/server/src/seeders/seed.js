const bcrypt = require('bcryptjs');
const {
  sequelize,
  connectDB,
  User,
  Restaurant,
  Organisation,
  FoodCategory,
  FoodListing,
  Order,
  OrderItem,
  Payment,
  FoodRescueRecord,
} = require('../models');
const PricingService = require('../services/pricingService');
const FoodExpiryService = require('../services/foodExpiryService');

async function seedDatabase() {
  try {
    console.log('[Seeder] Connecting to database...');
    await connectDB();
    console.log('[Seeder] Synchronizing schema (force=true)...');
    await sequelize.sync({ force: true });

    console.log('[Seeder] Creating users & roles...');
    const defaultPassword = await bcrypt.hash('Password123!', 10);

    // 1. Admin
    const admin = await User.create({
      name: 'Srikanth Nadimidoddi',
      email: 'nadimidoddisrikanthsrikanth@gmail.com',
      password_hash: defaultPassword,
      phone: '+91 63035 55690',
      role: 'ADMIN',
      status: 'ACTIVE',
    });

    // 2. Restaurant 1
    const restUser1 = await User.create({
      name: 'Chef Anita Deshmukh',
      email: 'restaurant@greenleaf.com',
      password_hash: defaultPassword,
      phone: '+916303555690',
      role: 'RESTAURANT',
      status: 'ACTIVE',
    });

    const restaurant1 = await Restaurant.create({
      owner_user_id: restUser1.id,
      name: 'Green Leaf Kitchen',
      description: 'Pure vegetarian gourmet kitchen offering fresh authentic delicacies with sustainable kitchen practices.',
      address: 'Shop 12, Indiranagar 100ft Road, Bengaluru',
      latitude: 12.9716,
      longitude: 77.5946,
      phone: '+91 98765 00002',
      approval_status: 'APPROVED',
      allows_delivery: true,
      fssai_license: 'FSSAI-11223344556677',
    });

    // 3. Restaurant 2
    const restUser2 = await User.create({
      name: 'Vikram Singhania',
      email: 'chef@spicesymphony.com',
      password_hash: defaultPassword,
      phone: '+91 98765 00003',
      role: 'RESTAURANT',
      status: 'ACTIVE',
    });

    const restaurant2 = await Restaurant.create({
      owner_user_id: restUser2.id,
      name: 'Spice Symphony Bistro',
      description: 'Modern North & South Indian culinary delights, prepared daily with premium whole spices.',
      address: 'Plot 45, Koramangala 5th Block, Bengaluru',
      latitude: 12.9352,
      longitude: 77.6245,
      phone: '+91 98765 00003',
      approval_status: 'APPROVED',
      allows_delivery: false,
      fssai_license: 'FSSAI-99887766554433',
    });

    // 4. Organisation
    const orgUser = await User.create({
      name: 'Sister Mary Fernandez',
      email: 'ngo@annapoorna.org',
      password_hash: defaultPassword,
      phone: '+91 98765 00004',
      role: 'ORGANISATION',
      status: 'ACTIVE',
    });

    const organisation = await Organisation.create({
      owner_user_id: orgUser.id,
      name: 'Annapoorna Food Relief NGO',
      organisation_type: 'NGO',
      address: '88 Ashraya Bhavan, Austin Town, Bengaluru',
      phone: '+91 98765 00004',
      registration_number: 'NGO-KA-2018-9921',
      verification_status: 'VERIFIED',
    });

    // 5. Customer
    const customer = await User.create({
      name: 'Rahul Sharma',
      email: 'customer@gmail.com',
      password_hash: defaultPassword,
      phone: '+91 98765 00005',
      role: 'CUSTOMER',
      status: 'ACTIVE',
    });

    console.log('[Seeder] Creating Food Categories...');
    const catBiryani = await FoodCategory.create({
      name: 'Rice & Biryani',
      description: 'Flavorful aromatic rice pots, authentic dum biryanis, and pulao.',
      icon_name: 'Utensils',
    });
    const catCurry = await FoodCategory.create({
      name: 'Curries & Gravies',
      description: 'Rich paneer curries, dal tadka, koftas, and regional gravies.',
      icon_name: 'Soup',
    });
    const catBread = await FoodCategory.create({
      name: 'Breads & Combos',
      description: 'Tandoori rotis, naans, parathas, and meal thali combos.',
      icon_name: 'Wheat',
    });
    const catSnacks = await FoodCategory.create({
      name: 'Snacks & Quick Bites',
      description: 'Samosas, kathi rolls, cutlets, and hot evening snacks.',
      icon_name: 'Pizza',
    });
    const catDesserts = await FoodCategory.create({
      name: 'Desserts & Sweets',
      description: 'Indian mithai, pastries, halwa, and sweet treats.',
      icon_name: 'Cake',
    });

    console.log('[Seeder] Creating realistic food listings...');
    const now = new Date();

    // Helper to calculate prep time 3 hours ago and collection deadline 4 hours in future
    const threeHoursAgo = new Date(now.getTime() - 3 * 60 * 60 * 1000);
    const expiresAtValid = FoodExpiryService.calculate12HourExpiry(threeHoursAgo); // 9 hours remaining
    const tonightDeadline = new Date(now.getTime() + 4 * 60 * 60 * 1000); // 4 hours from now

    // Listing 1: Veg Biryani (Green Leaf)
    const price1 = PricingService.calculateSurplusPrice(200);
    const listing1 = await FoodListing.create({
      restaurant_id: restaurant1.id,
      category_id: catBiryani.id,
      name: 'Hyderabadi Vegetable Dum Biryani',
      description: 'Fragrant basmati rice layered with fresh seasonal vegetables, mint, caramelized onions, and saffron spices. Served with raita.',
      image_url: 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=800&auto=format&fit=crop&q=80',
      original_price: price1.originalPrice,
      discounted_price: price1.discountedPrice,
      discount_percentage: price1.discountPercentage,
      initial_quantity: 20,
      available_quantity: 16,
      reserved_quantity: 0,
      prepared_at: threeHoursAgo,
      listed_at: new Date(now.getTime() - 2 * 60 * 60 * 1000),
      collection_deadline: tonightDeadline,
      expires_at: expiresAtValid,
      storage_information: 'Kept in thermal food-grade hot cases at 65°C.',
      allergen_information: 'Contains Dairy (Ghee, Curd). Nut-free.',
      dietary_type: 'VEG',
      pickup_instructions: 'Collect from Counter 2. Bring your own bag or container for zero plastic waste.',
      is_bulk_available: true,
      listing_status: 'AVAILABLE',
    });

    // Listing 2: Paneer Butter Masala (Green Leaf)
    const price2 = PricingService.calculateSurplusPrice(240);
    await FoodListing.create({
      restaurant_id: restaurant1.id,
      category_id: catCurry.id,
      name: 'Shahi Paneer Butter Masala',
      description: 'Fresh malai paneer cubes simmered in a creamy, mild tomato-cashew gravy finished with kasuri methi.',
      image_url: 'https://images.unsplash.com/photo-1631452180519-c014fe946bc7?w=800&auto=format&fit=crop&q=80',
      original_price: price2.originalPrice,
      discounted_price: price2.discountedPrice,
      discount_percentage: price2.discountPercentage,
      initial_quantity: 15,
      available_quantity: 12,
      reserved_quantity: 0,
      prepared_at: new Date(now.getTime() - 2.5 * 60 * 60 * 1000),
      listed_at: new Date(now.getTime() - 1.5 * 60 * 60 * 1000),
      collection_deadline: tonightDeadline,
      expires_at: FoodExpiryService.calculate12HourExpiry(new Date(now.getTime() - 2.5 * 60 * 60 * 1000)),
      storage_information: 'Kept hot in stainless steel steam inserts.',
      allergen_information: 'Contains Milk / Cream and Cashews.',
      dietary_type: 'VEG',
      pickup_instructions: 'Ask for the Smart Surplus parcel at the main reception.',
      is_bulk_available: true,
      listing_status: 'AVAILABLE',
    });

    // Listing 3: Dal Makhani & Roti Combo (Spice Symphony)
    const price3 = PricingService.calculateSurplusPrice(180);
    const listing3 = await FoodListing.create({
      restaurant_id: restaurant2.id,
      category_id: catBread.id,
      name: 'Slow-Cooked Dal Makhani & 3 Tandoori Rotis',
      description: 'Whole black lentils slow-cooked overnight with churned butter and cream, served with 3 soft whole wheat tandoori rotis.',
      image_url: 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=800&auto=format&fit=crop&q=80',
      original_price: price3.originalPrice,
      discounted_price: price3.discountedPrice,
      discount_percentage: price3.discountPercentage,
      initial_quantity: 30,
      available_quantity: 25,
      reserved_quantity: 0,
      prepared_at: new Date(now.getTime() - 3.5 * 60 * 60 * 1000),
      listed_at: new Date(now.getTime() - 2 * 60 * 60 * 1000),
      collection_deadline: tonightDeadline,
      expires_at: FoodExpiryService.calculate12HourExpiry(new Date(now.getTime() - 3.5 * 60 * 60 * 1000)),
      storage_information: 'Hot food warmer above 60°C.',
      allergen_information: 'Gluten (Wheat), Dairy (Butter).',
      dietary_type: 'VEG',
      pickup_instructions: 'Pickup at Koramangala outlet takeaway desk.',
      is_bulk_available: true,
      listing_status: 'AVAILABLE',
    });

    // Listing 4: Chicken Tikka Roll (Spice Symphony)
    const price4 = PricingService.calculateSurplusPrice(220);
    await FoodListing.create({
      restaurant_id: restaurant2.id,
      category_id: catSnacks.id,
      name: 'Charcoal Grilled Chicken Tikka Wrap (2 Pcs)',
      description: 'Tender tandoori chicken tikka chunks with crunchy pickled onions, green mint chutney, wrapped in flaky parathas.',
      image_url: 'https://images.unsplash.com/photo-1626777552726-4a6b54c97e46?w=800&auto=format&fit=crop&q=80',
      original_price: price4.originalPrice,
      discounted_price: price4.discountedPrice,
      discount_percentage: price4.discountPercentage,
      initial_quantity: 18,
      available_quantity: 14,
      reserved_quantity: 0,
      prepared_at: new Date(now.getTime() - 2 * 60 * 60 * 1000),
      listed_at: new Date(now.getTime() - 1 * 60 * 60 * 1000),
      collection_deadline: tonightDeadline,
      expires_at: FoodExpiryService.calculate12HourExpiry(new Date(now.getTime() - 2 * 60 * 60 * 1000)),
      storage_information: 'Packed in foil boxes; store chilled or consume within 2 hours of collection.',
      allergen_information: 'Gluten, Poultry, Milk.',
      dietary_type: 'NON_VEG',
      pickup_instructions: 'Provide order ID SS-XXXX at the dispatch door.',
      is_bulk_available: false,
      listing_status: 'AVAILABLE',
    });

    // Listing 5: Assorted Gulab Jamun (Green Leaf)
    const price5 = PricingService.calculateSurplusPrice(140);
    await FoodListing.create({
      restaurant_id: restaurant1.id,
      category_id: catDesserts.id,
      name: 'Mawa Gulab Jamun Box (6 Pieces)',
      description: 'Warm, soft khoya dumplings soaked in fragrant cardamom and rose-infused sugar syrup.',
      image_url: 'https://images.unsplash.com/photo-1601050690597-df0568f70950?w=800&auto=format&fit=crop&q=80',
      original_price: price5.originalPrice,
      discounted_price: price5.discountedPrice,
      discount_percentage: price5.discountPercentage,
      initial_quantity: 12,
      available_quantity: 9,
      reserved_quantity: 0,
      prepared_at: new Date(now.getTime() - 4 * 60 * 60 * 1000),
      listed_at: new Date(now.getTime() - 2 * 60 * 60 * 1000),
      collection_deadline: tonightDeadline,
      expires_at: FoodExpiryService.calculate12HourExpiry(new Date(now.getTime() - 4 * 60 * 60 * 1000)),
      storage_information: 'Sealed airtight containers.',
      allergen_information: 'Contains Dairy (Khoya, Ghee).',
      dietary_type: 'VEG',
      pickup_instructions: 'Collect from dessert showcase.',
      is_bulk_available: false,
      listing_status: 'AVAILABLE',
    });

    // Listing 6: EXPIRED listing (prepared 14 hours ago) to verify expired behavior
    const fourteenHoursAgo = new Date(now.getTime() - 14 * 60 * 60 * 1000);
    const expiredAt = FoodExpiryService.calculate12HourExpiry(fourteenHoursAgo); // expired 2 hours ago
    await FoodListing.create({
      restaurant_id: restaurant1.id,
      category_id: catBiryani.id,
      name: 'Afternoon Paneer Pulao (Expired Demo Item)',
      description: 'Demonstration item: Prepared over 12 hours ago. Strictly blocked from marketplace by backend 12h rule.',
      image_url: 'https://images.unsplash.com/photo-1589302168068-964664d93dc0?w=800&auto=format&fit=crop&q=80',
      original_price: 180,
      discounted_price: 90,
      discount_percentage: 50,
      initial_quantity: 10,
      available_quantity: 5,
      reserved_quantity: 0,
      prepared_at: fourteenHoursAgo,
      listed_at: fourteenHoursAgo,
      collection_deadline: expiredAt,
      expires_at: expiredAt,
      storage_information: 'Expired test listing',
      allergen_information: 'Dairy',
      dietary_type: 'VEG',
      pickup_instructions: 'Demonstration expired record',
      is_bulk_available: false,
      listing_status: 'EXPIRED',
    });

    console.log('[Seeder] Creating sample completed orders & impact data...');
    // Seed 1 completed customer order
    const sampleOrder1 = await Order.create({
      order_number: 'SS-20261009-SAMPLE1',
      customer_user_id: customer.id,
      restaurant_id: restaurant1.id,
      order_type: 'STANDARD',
      fulfillment_type: 'PICKUP',
      subtotal: 400.0,
      discount_total: 200.0,
      final_total: 200.0,
      payment_status: 'COMPLETED',
      order_status: 'COMPLETED',
      pickup_time: new Date(now.getTime() - 1 * 60 * 60 * 1000),
      created_at: new Date(now.getTime() - 2 * 60 * 60 * 1000),
    });

    await OrderItem.create({
      order_id: sampleOrder1.id,
      food_listing_id: listing1.id,
      food_name_snapshot: listing1.name,
      quantity: 2,
      original_unit_price: 200.0,
      discounted_unit_price: 100.0,
      line_total: 200.0,
      savings_total: 200.0,
    });

    await Payment.create({
      order_id: sampleOrder1.id,
      payment_reference: 'SIM-PAY-SAMPLE1',
      payment_method: 'SIMULATED_CARD',
      amount: 200.0,
      payment_status: 'COMPLETED',
    });

    await FoodRescueRecord.create({
      order_id: sampleOrder1.id,
      restaurant_id: restaurant1.id,
      portions_rescued: 2,
      food_weight_kg: 0.9,
      savings_amount: 200.0,
      recorded_at: new Date(now.getTime() - 1 * 60 * 60 * 1000),
    });

    // Seed 1 completed bulk order by organisation
    const sampleBulkOrder = await Order.create({
      order_number: 'SS-20261009-BULK1',
      customer_user_id: orgUser.id,
      organisation_id: organisation.id,
      restaurant_id: restaurant2.id,
      order_type: 'BULK',
      fulfillment_type: 'PICKUP',
      subtotal: 900.0,
      discount_total: 450.0,
      final_total: 450.0,
      payment_status: 'COMPLETED',
      order_status: 'COMPLETED',
      pickup_time: new Date(now.getTime() - 30 * 60 * 1000),
      created_at: new Date(now.getTime() - 2 * 60 * 60 * 1000),
    });

    await OrderItem.create({
      order_id: sampleBulkOrder.id,
      food_listing_id: listing3.id,
      food_name_snapshot: listing3.name,
      quantity: 5,
      original_unit_price: 180.0,
      discounted_unit_price: 90.0,
      line_total: 450.0,
      savings_total: 450.0,
    });

    await Payment.create({
      order_id: sampleBulkOrder.id,
      payment_reference: 'SIM-PAY-BULK1',
      payment_method: 'SIMULATED_UPI',
      amount: 450.0,
      payment_status: 'COMPLETED',
    });

    await FoodRescueRecord.create({
      order_id: sampleBulkOrder.id,
      restaurant_id: restaurant2.id,
      portions_rescued: 5,
      food_weight_kg: 2.25,
      savings_amount: 450.0,
      recorded_at: new Date(now.getTime() - 30 * 60 * 1000),
    });

    console.log('=======================================================');
    console.log(' DATABASE SEEDING COMPLETED SUCCESSFULLY!');
    console.log(' Demo Accounts Created:');
    console.log(' 1. Admin:        nadimidoddisrikanthsrikanth@gmail.com / Password123!');
    console.log(' 2. Restaurant 1: restaurant@greenleaf.com   / Password123!');
    console.log(' 3. Restaurant 2: chef@spicesymphony.com     / Password123!');
    console.log(' 4. Organisation: ngo@annapoorna.org         / Password123!');
    console.log(' 5. Customer:     customer@gmail.com         / Password123!');
    console.log('=======================================================');
  } catch (err) {
    console.error('[Seeder] Error during seeding:', err);
    process.exit(1);
  }
}

if (require.main === module) {
  seedDatabase().then(() => process.exit(0));
}

module.exports = seedDatabase;

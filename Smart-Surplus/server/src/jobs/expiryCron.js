const cron = require('node-cron');
const models = require('../models');
const FoodExpiryService = require('../services/foodExpiryService');

function startExpiryCron() {
  console.log('[Cron] Initializing Food Expiry background worker (runs every 2 minutes)...');

  // Run on startup immediately
  FoodExpiryService.markExpiredListings(models).catch(err => {
    console.error('[Cron] Initial run error:', err.message);
  });

  // Scheduled check every 2 minutes: '*/2 * * * *'
  const task = cron.schedule('*/2 * * * *', async () => {
    await FoodExpiryService.markExpiredListings(models);
  });

  return task;
}

module.exports = { startExpiryCron };

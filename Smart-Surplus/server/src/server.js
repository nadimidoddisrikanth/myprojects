const app = require('./app');
const config = require('./config/config');
const { connectDB, sequelize } = require('./models');
const { startExpiryCron } = require('./jobs/expiryCron');

async function startServer() {
  try {
    console.log('[Server] Connecting to database...');
    await connectDB();

    // Sync database tables
    console.log('[Server] Synchronizing database tables...');
    await sequelize.sync();
    console.log('[Server] Database synchronization complete.');

    // Start background food expiry cron worker
    startExpiryCron();

    const server = app.listen(config.port, '0.0.0.0', () => {
      console.log(`=======================================================`);
      console.log(` SMART SURPLUS API SERVER RUNNING ON PORT ${config.port}`);
      console.log(` Mode: ${config.nodeEnv}`);
      console.log(` Database: ${sequelize.getDialect().toUpperCase()}`);
      console.log(` Expiry Limit: ${config.maxFoodAgeHours} Hours Maximum Window`);
      console.log(` Mandatory Discount: ${config.mandatoryDiscountPercent}% Off`);
      console.log(`=======================================================`);
    });

    return server;
  } catch (error) {
    console.error('[Server] Critical failure during startup:', error);
    process.exit(1);
  }
}

if (require.main === module) {
  startServer();
}

module.exports = { startServer };

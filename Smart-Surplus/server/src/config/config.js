require('dotenv').config();

module.exports = {
  port: process.env.PORT || 5000,
  nodeEnv: process.env.NODE_ENV || 'development',
  jwtSecret: process.env.JWT_SECRET || 'smart-surplus-super-secret-jwt-key-2026',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  db: {
    dialect: process.env.DB_DIALECT || 'mysql',
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || 3306,
    database: process.env.DB_NAME || 'smart_surplus',
    username: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
  },
  clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',
  maxFoodAgeHours: 12,
  mandatoryDiscountPercent: 50,
};

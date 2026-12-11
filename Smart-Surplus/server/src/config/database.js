const { Sequelize } = require('sequelize');
const path = require('path');
const fs = require('fs');
const config = require('./config');

const dataDir = path.join(__dirname, '../../data');
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

let sequelize;

if (config.db.dialect === 'sqlite' || process.env.NODE_ENV === 'test') {
  const storagePath = process.env.SQLITE_STORAGE || path.join(dataDir, 'smart_surplus.sqlite');
  sequelize = new Sequelize({
    dialect: 'sqlite',
    storage: storagePath,
    logging: false,
    define: {
      timestamps: true,
      underscored: true,
    },
  });
} else {
  // MySQL configuration
  sequelize = new Sequelize(config.db.database, config.db.username, config.db.password, {
    host: config.db.host,
    port: config.db.port,
    dialect: 'mysql',
    logging: false,
    pool: {
      max: 10,
      min: 0,
      acquire: 30000,
      idle: 10000,
    },
    define: {
      timestamps: true,
      underscored: true,
    },
  });
}

async function connectDB() {
  try {
    await sequelize.authenticate();
    console.log(`[Database] Connected successfully to ${sequelize.getDialect().toUpperCase()} database.`);
    return sequelize;
  } catch (error) {
    console.error(`[Database] Connection to ${config.db.dialect.toUpperCase()} failed:`, error.message);
    throw error;
  }
}

module.exports = {
  getSequelize: () => sequelize,
  connectDB,
  sequelize,
};

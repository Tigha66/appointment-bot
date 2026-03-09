const { Sequelize } = require('sequelize');
require('dotenv').config();

const sequelize = new Sequelize(
  process.env.DB_NAME || 'appointment_bot',
  process.env.DB_USER || 'postgres',
  process.env.DB_PASSWORD || '',
  {
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || 5432,
    dialect: 'postgres',
    logging: process.env.NODE_ENV === 'development' ? console.log : false,
    pool: {
      max: 5,
      min: 0,
      acquire: 30000,
      idle: 10000
    }
  }
);

// For SQLite (development)
const sequelizeDev = new Sequelize({
  dialect: 'sqlite',
  storage: './database.sqlite',
  logging: false
});

const sequelize = process.env.DATABASE_URL ? 
  new Sequelize(process.env.DATABASE_URL) :
  sequelizeDev;

module.exports = sequelize;

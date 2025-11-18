require('dotenv').config(); // charge .env

module.exports = {
  development: {
    username: process.env.DB_USER || "root",
    password: process.env.DB_PASS !== undefined ? process.env.DB_PASS : null,
    database: process.env.DB_NAME || "bus_app",
    host: process.env.DB_HOST || "127.0.0.1",
    dialect: "mysql"
  },
  test: {
    username: process.env.DB_USER || "root",
    password: process.env.DB_PASS !== undefined ? process.env.DB_PASS : null,
    database: process.env.DB_NAME_TEST || "bus_app_test",
    host: process.env.DB_HOST || "127.0.0.1",
    dialect: "mysql"
  },
  production: {
    username: process.env.DB_USER || "root",
    password: process.env.DB_PASS !== undefined ? process.env.DB_PASS : null,
    database: process.env.DB_NAME_PROD || "bus_app_prod",
    host: process.env.DB_HOST || "127.0.0.1",
    dialect: "mysql"
  }
};
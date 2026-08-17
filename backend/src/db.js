// backend/src/db.js 
const { Pool } = require("pg");
const path = require("path");

// PAKSA dotenv baca .env di folder yang sama dengan db.js
require("dotenv").config({ path: path.join(__dirname, ".env") });

console.log("DB_PASS:", process.env.DB_PASS, " (type:", typeof process.env.DB_PASS + ")");

const pool = new Pool({
  user: process.env.DB_USER,
  host: process.env.DB_HOST,
  database: process.env.DB_NAME,
  password: process.env.DB_PASS,           
  port: process.env.DB_PORT || 5432,
});

module.exports = pool;

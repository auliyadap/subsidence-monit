// backend/src/config/constants.js
require("dotenv").config();

const PORT       = process.env.PORT || 3000;
const JWT_SECRET = process.env.JWT_SECRET || "SUPER_SECRET_KEY";

module.exports = { PORT, JWT_SECRET };

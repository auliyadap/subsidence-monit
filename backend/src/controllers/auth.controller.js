// backend/src/controllers/auth.controller.js
const pool = require("../db");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { JWT_SECRET } = require("../config/constants");

exports.login = async (req, res, next) => {
  const { username, password } = req.body;

  try {
    const q = await pool.query("SELECT * FROM users WHERE username = $1", [username]);

    if (q.rowCount === 0) {
      return res.status(400).json({ error: "User tidak ditemukan" });
    }

    const user = q.rows[0];

    const match = await bcrypt.compare(password, user.password);
    if (!match) {
      return res.status(400).json({ error: "Password salah" });
    }

    // ✅ blok kalau user nonaktif
    if (String(user.status || "").toLowerCase() !== "active") {
      return res.status(403).json({ error: "Akun nonaktif. Hubungi admin." });
    }

    await pool.query("UPDATE users SET last_login = NOW() WHERE id = $1", [user.id]);

    // ✅ token bawa role + status
    const token = jwt.sign(
      {
        id: user.id,
        username: user.username,
        role: user.role,
        status: user.status,
      },
      JWT_SECRET,
      { expiresIn: "2h" }
    );

    return res.json({
      token,
      user: {
        id: user.id,
        username: user.username,
        role: user.role,
        status: user.status,
      },
    });
  } catch (err) {
    return next(err);
  }
};

const jwt = require("jsonwebtoken");
const { JWT_SECRET } = require("../config/constants");

module.exports = function authMiddleware(req, res, next) {
  const authHeader = req.headers.authorization;

  // 1) Token wajib ada
  if (!authHeader) {
    return res.status(401).json({ message: "Token tidak ada" });
  }

  // 2) Format: "Bearer <token>"
  const [scheme, token] = authHeader.split(" ");
  if (scheme !== "Bearer" || !token) {
    return res.status(401).json({ message: "Format token salah" });
  }

  try {
    // 3) Verify token
    const decoded = jwt.verify(token, JWT_SECRET);

    // 4) Simpan user payload biar bisa dipakai requireAdmin, dll
    req.user = decoded;

    return next();
  } catch (err) {
    return res.status(401).json({ message: "Token tidak valid" });
  }
};

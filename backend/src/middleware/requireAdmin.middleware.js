// backend/src/middleware/requireAdmin.middleware.js
module.exports = function requireAdmin(req, res, next) {
  const role = String(req.user?.role || "").toLowerCase();

  // kalau auth.middleware belum set req.user, ini biasanya bug wiring
  if (!role) {
    return res.status(401).json({ message: "Unauthorized" });
  }

  if (role !== "admin" && role !== "superadmin") {
    return res.status(403).json({ message: "Forbidden: Admin only" });
  }

  next();
};

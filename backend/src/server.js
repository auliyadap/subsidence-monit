const express = require("express");
const cors = require("cors");
const path = require("path");

const authRoutes  = require("./routes/auth.routes");
const usersRoutes = require("./routes/users.routes");
const statsRoutes = require("./routes/stats.routes");
const insarRoutes = require("./routes/insar.routes");

const auth = require("./middleware/auth.middleware");

const app = express();
app.use(cors());
app.use(express.json());

// public
app.use("/", express.static(path.join(__dirname, "../../frontend/public")));

// admin pages (static)
app.use("/admin", express.static(path.join(__dirname, "../../frontend/admin")));

// AUTH
app.use("/api", authRoutes);

app.use("/api/admin", auth);
app.use("/api/admin", usersRoutes);
app.use("/api/admin", statsRoutes);
app.use("/api/admin", insarRoutes);

// API 404 JSON
app.use("/api", (req, res) => res.status(404).json({ message: "API endpoint tidak ditemukan" }));

// Global error handler JSON
app.use((err, req, res, next) => {
  console.error(err);
  const status = err.status || err.statusCode || 500;
  return res.status(status).json({ message: err.message || "Internal Server Error" });
});

app.get("/ping", (req, res) => res.send("PONG"));

app.listen(3000, () => console.log("server berjalan di port 3000"));

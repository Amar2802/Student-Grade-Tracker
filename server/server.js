require("dotenv").config();
const express = require("express");
const cors = require("cors");
const connectDB = require("./config/db");
const { protect } = require("./middleware/authMiddleware");

const authRoutes = require("./routes/authRoutes");
const subjectRoutes = require("./routes/subjectRoutes");
const gradeRoutes = require("./routes/gradeRoutes");
const upcomingRoutes = require("./routes/upcomingRoutes");
const backupRoutes = require("./routes/backupRoutes");
const dashboardRoutes = require("./routes/dashboardRoutes");

const app = express();

// Middleware
app.use(cors());
app.use(express.json({ limit: "2mb" }));

// Health check
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", app: "GradePulse", stack: "MERN" });
});

// Public Auth Routes
app.use("/api/auth", authRoutes);

// Protected API Routes
app.use("/api/subjects", protect, subjectRoutes);
app.use("/api/grades", protect, gradeRoutes);
app.use("/api/upcoming", protect, upcomingRoutes);
app.use("/api/backup", protect, backupRoutes);
app.use("/api", protect, dashboardRoutes);

// Global error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  if (err.name === "CastError") {
    return res.status(400).json({ message: "Invalid ID format." });
  }
  if (err.name === "ValidationError") {
    return res.status(400).json({ message: err.message });
  }
  res.status(500).json({ message: "Internal server error." });
});

const PORT = process.env.PORT || 5000;

connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`GradePulse Server running on http://localhost:${PORT}`);
  });
});

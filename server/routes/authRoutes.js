const express = require("express");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const { protect, JWT_SECRET } = require("../middleware/authMiddleware");

const router = express.Router();

const generateToken = (id) =>
  jwt.sign({ id }, JWT_SECRET, { expiresIn: "30d" });

const sanitizeUser = (user) => ({
  _id: user._id,
  name: user.name,
  email: user.email,
  roll_number: user.roll_number || "",
  university: user.university || "",
  degree: user.degree || "",
});

// POST /api/auth/register
router.post("/register", async (req, res, next) => {
  try {
    const name = (req.body.name || "").trim();
    const email = (req.body.email || "").trim().toLowerCase();
    const password = req.body.password || "";
    const roll_number = (req.body.roll_number || "").trim();
    const university = (req.body.university || "").trim();
    const degree = (req.body.degree || "").trim();

    if (!name || !email || password.length < 6) {
      return res.status(400).json({
        message: "Name, valid email, and password (6+ characters) are required.",
      });
    }

    const exists = await User.findOne({ email });
    if (exists) {
      return res.status(409).json({ message: "Email is already registered." });
    }

    const user = await User.create({
      name,
      email,
      password,
      roll_number,
      university,
      degree,
    });

    res.status(201).json({
      token: generateToken(user._id),
      user: sanitizeUser(user),
    });
  } catch (error) {
    next(error);
  }
});

// POST /api/auth/login
router.post("/login", async (req, res, next) => {
  try {
    const email = (req.body.email || "").trim().toLowerCase();
    const password = req.body.password || "";

    if (!email || !password) {
      return res.status(400).json({ message: "Email and password are required." });
    }

    const user = await User.findOne({ email });
    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({ message: "Invalid email or password." });
    }

    res.json({
      token: generateToken(user._id),
      user: sanitizeUser(user),
    });
  } catch (error) {
    next(error);
  }
});

// GET /api/auth/me
router.get("/me", protect, (req, res) => {
  res.json({ user: sanitizeUser(req.user) });
});

// PUT /api/auth/profile
router.put("/profile", protect, async (req, res, next) => {
  try {
    const name = (req.body.name || "").trim();
    const roll_number = (req.body.roll_number || "").trim();
    const university = (req.body.university || "").trim();
    const degree = (req.body.degree || "").trim();

    if (!name) {
      return res.status(400).json({ message: "Name is required." });
    }

    const updated = await User.findByIdAndUpdate(
      req.user._id,
      { name, roll_number, university, degree },
      { new: true, runValidators: true }
    ).select("-password");

    res.json({ user: sanitizeUser(updated), message: "Profile updated!" });
  } catch (error) {
    next(error);
  }
});

module.exports = router;

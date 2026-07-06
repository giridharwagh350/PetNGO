import express from "express";
import User from "../models/User.js";
import bcrypt from "bcryptjs"; // 🔥 use bcryptjs (consistent)
import jwt from "jsonwebtoken";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();


// ================= REGISTER =================
router.post("/register", async (req, res) => {
  try {
    const { name, email, password } = req.body;

    // ✅ validation
    if (!name || !email || !password) {
      return res.status(400).json("All fields required ❌");
    }

    // ✅ check existing
    const exists = await User.findOne({ email });
    if (exists) {
      return res.status(400).json("User already exists ❌");
    }

    // ✅ hash password
    const hashed = await bcrypt.hash(password, 10);

    const user = await User.create({
      name,
      email,
      password: hashed,
    });

    res.json({
      message: "Registered successfully ✅",
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });

  } catch (err) {
    console.error("REGISTER ERROR:", err);
    res.status(500).json("Register failed ❌");
  }
});


// ================= LOGIN =================
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    // ✅ validation
    if (!email || !password) {
      return res.status(400).json("All fields required ❌");
    }

    const user = await User.findOne({ email });

    if (!user) {
      return res.status(400).json("User not found ❌");
    }

    const match = await bcrypt.compare(password, user.password);

    if (!match) {
      return res.status(400).json("Wrong password ❌");
    }

    const token = jwt.sign(
      {
        userId: user._id, // 🔥 MUST be userId
        role: user.role
      },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    res.json({
      message: "Login successful ✅",
      token,
      user: {
        id: user._id, // 🔥 added (important)
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });

  } catch (err) {
    console.error("LOGIN ERROR:", err);
    res.status(500).json("Login failed ❌");
  }
});


// ================= PROFILE =================
router.get("/profile", protect, async (req, res) => {
  try {
    const user = await User.findById(req.user.userId).select("-password");

    if (!user) {
      return res.status(404).json("User not found ❌");
    }

    res.json(user);

  } catch (err) {
    console.error("PROFILE ERROR:", err);
    res.status(500).json("Error fetching profile ❌");
  }
});

export default router;
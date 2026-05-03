import User from "../models/User.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

// 🔥 REGISTER
export const register = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    // ✅ validation
    if (!name || !email || !password) {
      return res.status(400).json("All fields required ❌");
    }

    // ✅ check existing user
    const exist = await User.findOne({ email });
    if (exist) {
      return res.status(400).json("User already exists ❌");
    }

    // ✅ hash password
    const hashed = await bcrypt.hash(password, 10);

    const user = await User.create({
      name,
      email,
      password: hashed
    });

    res.json({
      message: "User Registered ✅",
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    });

  } catch (err) {
    console.error("REGISTER ERROR:", err);
    res.status(500).json("Register failed ❌");
  }
};

// 🔥 LOGIN
export const login = async (req, res) => {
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
      return res.status(400).json("Invalid password ❌");
    }

    // 🔥 include role in token
    const token = jwt.sign(
      {
        id: user._id,
        role: user.role
      },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    res.json({
      message: "Login successful ✅",
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    });

  } catch (err) {
    console.error("LOGIN ERROR:", err);
    res.status(500).json("Login failed ❌");
  }
};

// 🔥 GET PROFILE
export const getProfile = async (req, res) => {
  try {
    if (!req.user?.id) {
      return res.status(401).json("User not authenticated ❌");
    }

    const user = await User.findById(req.user.id).select("-password");

    if (!user) {
      return res.status(404).json("User not found ❌");
    }

    res.json(user);

  } catch (err) {
    console.error("PROFILE ERROR:", err);
    res.status(500).json("Error fetching profile ❌");
  }
};
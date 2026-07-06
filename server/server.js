import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import connectDB from "./config/db.js";
import multer from "multer";
import path from "path";
import fs from "fs";

// 🔥 Load env FIRST
dotenv.config();

// 🔍 DEBUG (temporary — baad me remove kar dena)
console.log("👉 MONGO_URI =", process.env.MONGO_URI);

// 🔥 Connect DB AFTER env load
connectDB();

const app = express();

/* ================= MIDDLEWARE ================= */

// ✅ JSON parser
app.use(express.json());

// ✅ CORS
app.use(
  cors({
    origin: "http://localhost:3000",
    credentials: true,
  })
);

// ================= FILE UPLOAD SETUP =================

// ✅ Ensure uploads folder exists
const uploadPath = path.join(process.cwd(), "uploads");

if (!fs.existsSync(uploadPath)) {
  fs.mkdirSync(uploadPath, { recursive: true });
}

// ✅ Multer config
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadPath);
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + path.extname(file.originalname));
  },
});

export const upload = multer({ storage });

// ================= ROUTES =================

import adoptionRoutes from "./routes/adoptionRoutes.js";
import authRoutes from "./routes/authRoutes.js";
import petRoutes from "./routes/petRoutes.js";
import donationRoutes from "./routes/donationRoutes.js";

app.use("/api/auth", authRoutes);
app.use("/api/pets", petRoutes);
app.use("/api/adoptions", adoptionRoutes);
app.use("/api/donations", donationRoutes);

// ================= STATIC =================
app.use("/uploads", express.static("uploads"));

// ================= TEST =================
app.get("/", (req, res) => {
  res.send("Pet NGO API Running 🚀");
});

// ================= ERROR HANDLING =================
app.use((req, res) => {
  res.status(404).json({ message: "Route not found ❌" });
});

app.use((err, req, res, next) => {
  console.error("SERVER ERROR:", err);
  res.status(500).json({ message: "Something went wrong ❌" });
});

// ================= SERVER =================
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});
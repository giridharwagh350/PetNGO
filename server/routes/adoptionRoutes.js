import express from "express";
import { protect, adminOnly } from "../middleware/authMiddleware.js";

import {
  createAdoption,
  getAllAdoptions,
  updateAdoptionStatus,
  getMyAdoptions
} from "../controllers/adoptionController.js";

const router = express.Router();

// ================= DEBUG MIDDLEWARE (TEMP) =================
// 🔥 यह check करेगा request आ भी रही है या नहीं
router.use((req, res, next) => {
  console.log(`ADOPTION ROUTE HIT: ${req.method} ${req.originalUrl}`);
  next();
});

// ================= CREATE =================
// 🔥 User must be logged in
router.post("/", protect, (req, res, next) => {
  console.log("CREATE ADOPTION BODY:", req.body);
  console.log("USER FROM TOKEN:", req.user);
  next();
}, createAdoption);

// ================= USER =================
router.get("/my", protect, getMyAdoptions);

// ================= ADMIN =================
router.get("/", protect, adminOnly, getAllAdoptions);

// ================= UPDATE =================
router.put("/:id", protect, adminOnly, (req, res, next) => {
  console.log("UPDATE STATUS:", req.body);
  next();
}, updateAdoptionStatus);

export default router;
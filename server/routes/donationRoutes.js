import express from "express";
import Donation from "../models/Donation.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/my", protect, async (req, res) => {
  const data = await Donation.find({ user: req.user.userId });
  res.json(data);
});


export default router;
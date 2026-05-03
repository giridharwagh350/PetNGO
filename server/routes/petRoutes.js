import express from "express";
import Pet from "../models/Pet.js";
import {
  addPet,
  getPets,
  getPetById,
  getMyPets,
  deletePet
} from "../controllers/petController.js";

import { protect, adminOnly } from "../middleware/authMiddleware.js";
import { upload } from "../config/multer.js";

const router = express.Router();

/* ===========================
   🔥 ROUTES ORDER IMPORTANT
=========================== */


router.get("/my", protect, getMyPets);
router.post("/", protect, upload.single("image"), addPet);
router.get("/", getPets);
router.get("/:id", getPetById);



// ✅ DELETE PET (ADMIN ONLY)
router.delete("/:id", protect, adminOnly, deletePet);

// ✅ UPDATE PET
router.put("/:id", protect, async (req, res) => {
  try {
    const pet = await Pet.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );

    if (!pet) {
      return res.status(404).json({ message: "Pet not found ❌" });
    }

    res.json(pet);

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error updating pet ❌" });
  }
});

export default router;
const express = require("express");
const router = express.Router();
const Pet = require("../models/Pet");
const auth = require("../middleware/authMiddleware");

router.get("/my",  auth, async (req, res) => {
  const userId = req.user?.userId || req.user?.id || req.user?._id;
  const pets = await Pet.find({user: userId});
  res.json(pets);
});

router.get("/:id", async (req, res) => {
  try {
    const pet = await Pet.findById(req.params.id);

    if (!pet) {
      return res.status(404).json("Pet not found ");
    }

    res.json(pet);

  } catch {
    res.status(400).json("Invalid ID ");
  }
});

router.post("/", auth, async (req, res) => {
  try {
    const userId = req.user?.userId || req.user?.id || req.user?._id;

    if(!userId){
      return res.status(401).json("User not found in token");
    }
    const newPet = new Pet({
      ...req.body,
      user: userId,
    });

    await newPet.save();

    res.json(newPet);

  } catch (err) {
    console.log("Add pet error:", err);
    res.status(500).json("Failed to add pet ");
  }
});

router.get("/",  async (req, res) => {
  try{
    const pets = await Pet.find().sort({_id: -1});
   res.json(pets);
  }catch(err){
    res.status(500).json("Failed to fetch pets")
  }
});

module.exports = router;
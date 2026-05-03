import Pet from "../models/Pet.js";
import mongoose from "mongoose";

// 🔥 CREATE PET (with image)
export const addPet = async (req, res) => {
  try {
    // ❗ safety check
    if (!req.user?.userId) {
      return res.status(401).json({ message: "Unauthorized ❌" });
    }

    const pet = await Pet.create({
      name: req.body.name,
      type: req.body.type,
      breed: req.body.breed,
      age: req.body.age,
      location: req.body.location,
      description: req.body.description,

      // ✅ IMAGE FIX
      image: req.file ? `/uploads/${req.file.filename}` : "",

      // ✅ USER LINK FIX (VERY IMPORTANT)
      postedBy: req.user.userId,

      status: "Available",
    });

    res.status(201).json(pet);

  } catch (err) {
    console.error("ADD PET ERROR:", err);
    res.status(500).json({ message: "Error adding pet ❌" });
  }
};

// 🔥 GET ALL PETS
export const getPets = async (req, res) => {
  try {
    const pets = await Pet.find()
      .populate("postedBy", "name email") // ✅ now works
      .sort({ createdAt: -1 });

    res.json(pets);
  } catch (err) {
    console.error("GET PETS ERROR:", err);
    res.status(500).json("Error fetching pets ❌");
  }
};

// 🔥 GET PET BY ID
export const getPetById = async (req, res) => {
  try {
    const { id } = req.params;

    // ✅ ID VALIDATION
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid ID ❌" });
    }

    const pet = await Pet.findById(id)
      .populate("postedBy", "name email");

    if (!pet) {
      return res.status(404).json({ message: "Pet not found ❌" });
    }

    res.json(pet);

  } catch (err) {
    console.error("GET PET ERROR:", err);
    res.status(500).json({ message: "Error fetching pet ❌" });
  }
};

// 🔥 GET MY PETS (USER DASHBOARD FIX)
export const getMyPets = async (req, res) => {
  try {
    if (!req.user?.userId) {
      return res.status(401).json({ message: "Unauthorized ❌" });
    }

    const pets = await Pet.find({
      postedBy: req.user.userId,
    }).sort({ createdAt: -1 });

    res.json(pets);

  } catch (err) {
    console.error("GET MY PETS ERROR:", err);
    res.status(500).json({ message: "Error fetching user pets ❌" });
  }
};

// 🔥 DELETE PET (ADMIN / OWNER FEATURE)
export const deletePet = async (req, res) => {
  try {
    const { id } = req.params;

    const pet = await Pet.findById(id);

    if (!pet) {
      return res.status(404).json({ message: "Pet not found ❌" });
    }

    await pet.deleteOne();

    res.json({ message: "Pet deleted successfully 🗑️" });

  } catch (err) {
    console.error("DELETE PET ERROR:", err);
    res.status(500).json({ message: "Error deleting pet ❌" });
  }
};
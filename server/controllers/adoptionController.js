import Adoption from "../models/Adoption.js";
import Pet from "../models/Pet.js";

// ================= CREATE =================
export const createAdoption = async (req, res) => {
  try {
    const { petId, name, email, message } = req.body;

    // 🔥 CHECK LOGIN
    if (!req.user?.userId) {
      return res.status(401).json({ message: "Unauthorized ❌" });
    }

    // 🔥 CHECK PET EXISTS
    const pet = await Pet.findById(petId);
    if (!pet) {
      return res.status(404).json({ message: "Pet not found ❌" });
    }

    // 🔥 PREVENT DUPLICATE REQUEST
    const alreadyRequested = await Adoption.findOne({
      petId,
      userId: req.user.userId,
    });

    if (alreadyRequested) {
      return res.status(400).json({ message: "Already requested ❌" });
    }

    // 🔥 CREATE ADOPTION
    const adoption = await Adoption.create({
      petId,
      userId: req.user.userId,
      name,
      email,
      message,
      status: "Pending",
    });

    res.status(201).json(adoption);

  } catch (err) {
    console.error("CREATE ADOPTION ERROR:", err);
    res.status(500).json({ message: "Adoption failed ❌" });
  }
};

// ================= ADMIN =================
export const getAllAdoptions = async (req, res) => {
  try {
    const data = await Adoption.find()
      .populate("petId")
      .populate("userId");

    res.json(data);

  } catch (err) {
    console.error("GET ALL ERROR:", err);
    res.status(500).json({ message: "Error fetching adoptions ❌" });
  }
};

// ================= USER =================
export const getMyAdoptions = async (req, res) => {
  try {
    if (!req.user?.userId) {
      return res.status(401).json({ message: "Unauthorized ❌" });
    }

    const data = await Adoption.find({
      userId: req.user.userId,
    }).populate("petId");

    res.json(data);

  } catch (err) {
    console.error("GET MY ERROR:", err);
    res.status(500).json({ message: "Error fetching user adoptions ❌" });
  }
};

// ================= UPDATE =================
export const updateAdoptionStatus = async (req, res) => {
  try {
    const { status } = req.body;

    // 🔥 VALIDATION
    if (!["Approved", "Rejected"].includes(status)) {
      return res.status(400).json({ message: "Invalid status ❌" });
    }

    const adoption = await Adoption.findById(req.params.id);

    if (!adoption) {
      return res.status(404).json({ message: "Adoption not found ❌" });
    }

    // 🔥 UPDATE ADOPTION
    adoption.status = status;
    adoption.updatedBy = req.user.userId;

    await adoption.save();

    // 🔥 UPDATE PET STATUS
    if (status === "Approved") {
      await Pet.findByIdAndUpdate(adoption.petId, {
        status: "Adopted",
      });
    }

    // 🔥 OPTIONAL: revert if rejected
    if (status === "Rejected") {
      await Pet.findByIdAndUpdate(adoption.petId, {
        status: "Available",
      });
    }

    res.json(adoption);

  } catch (err) {
    console.error("UPDATE ERROR:", err);
    res.status(500).json({ message: "Update failed ❌" });
  }
};
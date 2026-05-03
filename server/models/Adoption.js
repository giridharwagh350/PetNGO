import mongoose from "mongoose";

const adoptionSchema = new mongoose.Schema(
  {
    // 🔥 PET REFERENCE
    petId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Pet",
      required: true,
    },

    // 🔥 USER REFERENCE
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    // 🔥 USER INPUT
    name: {
      type: String,
      required: true,
      trim: true,
    },

    email: {
      type: String,
      required: true,
      lowercase: true,
    },

    message: {
      type: String,
      default: "",
    },

    // 🔥 STATUS
    status: {
      type: String,
      enum: ["Pending", "Approved", "Rejected"],
      default: "Pending",
    },

    // 🔥 ADMIN NOTE
    adminNote: {
      type: String,
      default: "",
    },

    // 🔥 WHO UPDATED
    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
  },
  { timestamps: true }
);

// 🔥 PREVENT DUPLICATE ADOPTION (VERY IMPORTANT)
adoptionSchema.index({ petId: 1, userId: 1 }, { unique: true });

export default mongoose.model("Adoption", adoptionSchema);
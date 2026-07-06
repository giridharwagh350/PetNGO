import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true
    },

    email: {
      type: String,
      required: true,
      unique: true,   // 🔥 prevent duplicate users
      lowercase: true,
      trim: true
    },

    password: {
      type: String,
      required: true,
      minlength: 6    // 🔥 basic validation
    },

    role: {
      type: String,
      enum: ["user", "admin"],
      default: "user"
    }
  },
  {
    timestamps: true // 🔥 adds createdAt, updatedAt
  }
);

export default mongoose.model("User", userSchema);

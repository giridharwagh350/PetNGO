import mongoose from "mongoose";

const petSchema = new mongoose.Schema({
  name: String,
  type: String,
  breed: String,
  age: String,
  location: String,
  description: String,
  image: String,

  // 🔥 FIX HERE
  postedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User"
  },

  status: {
    type: String,
    default: "Available"
  }
}, { timestamps: true });

export default mongoose.model("Pet", petSchema);

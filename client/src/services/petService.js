import axios from "axios";

const API_URL = "http://localhost:5000";

// 🔥 GET ALL PETS
export const getPets = async () => {
  try {
    const res = await axios.get(`${API_URL}/api/pets`);
    return res.data;
  } catch (err) {
    console.error("Error fetching pets:", err);
    return [];
  }
};

// 🔥 GET PET BY ID (FIXED)
export const getPetById = async (id) => {
  try {
    const res = await axios.get(`${API_URL}/api/pets/${id}`);
    return res.data;
  } catch (err) {
    console.error("Error fetching pet:", err);
    return null; // 🔥 IMPORTANT (prevents crash)
  }
};
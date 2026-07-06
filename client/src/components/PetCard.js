import React from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

// const API_URL = "http://localhost:5000";

function PetCard({ pet }) {
  const getImage = () => {
    if (!pet.image) return "https://via.placeholder.com/300";

    if (pet.image.startsWith("http")) return pet.image;

    return `${API_URL}${pet.image}`;
  };
  const navigate = useNavigate();

  const handleAdopt = async () => {
    try {
      const token = localStorage.getItem("token");

      if (!token) {
        alert("Please login first ❌");
        return;
      }

      await axios.post(
        '${process.env.REACT_APP_API_URL}/api/adoptions',
        {
          petId: pet._id,
          name: "User",
          email: "user@gmail.com",
          message: "I want to adopt"
        },
        {
          headers: {
            Authorization: `Bearer ${token}` // 🔥 MUST
          }
        }
      );

      alert("Adoption request sent 🐾");

    } catch (err) {
      console.error("ADOPTION ERROR:", err.response?.data || err);
      alert(err.response?.data?.message || "Adoption failed ❌");
    }
  };

  return (
    <div className="bg-white rounded-2xl shadow-lg overflow-hidden hover:shadow-2xl transition">

      {/* ✅ SAFE IMAGE */}
      <img
        src={getImage()}
        alt={pet.name}
        className="w-full h-48 object-cover rounded"
      />

      <div className="p-5">
        <h3 className="text-lg font-semibold">
          {pet.name || "No Name"}
        </h3>

        <p className="text-gray-500">
          {pet.breed || "Unknown Breed"}
        </p>

        <button
          onClick={() => navigate(`/pet/${pet._id}`)}  // ✅ FIXED
          className="mt-4 w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700"
        >
          View Details →
        </button>
      </div>
    </div>


  );
}

export default PetCard;
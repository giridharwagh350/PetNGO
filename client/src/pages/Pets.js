import React, { useEffect, useState, useCallback } from "react";
import axios from "axios";

// const API_URL = "http://localhost:5000";

function Pets() {
  const [pets, setPets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // ================= FETCH =================
  const fetchPets = useCallback(async () => {
    try {
      setError("");
      setLoading(true);

      const res = await axios.get(`${process.env.REACT_APP_API_URL}/api/pets`);

      // ✅ fix response
      setPets(res.data.pets || []);
    } catch (err) {
      console.error("Error fetching pets:", err);
      setError("Failed to load pets ❌");
      setPets([]);
    } finally {
      setLoading(false);
    }
  }, []);

  // ================= LOAD =================
  useEffect(() => {
    fetchPets();
  }, [fetchPets]);

  // ================= IMAGE FIX =================
  const getImageUrl = (image) => {
    if (!image) return "https://via.placeholder.com/300";

    if (image.startsWith("http")) return image;

    const clean = image.startsWith("/") ? image.slice(1) : image;
    return `${API_URL}/${clean}`;
  };

  // ================= FILTER =================
  const availablePets = pets.filter(
    (pet) => pet && pet.status === "Available"
  );

  return (
    <div className="mt-20 p-10 bg-gray-100 min-h-screen">

      {/* ================= HEADER ================= */}
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">
          Available Pets 🐾
        </h1>

        <button
          onClick={fetchPets}
          className="bg-blue-600 text-white px-4 py-2 rounded hover:scale-105 transition"
        >
          🔄 Refresh
        </button>
      </div>

      {/* ================= STATES ================= */}
      {loading ? (
        <p className="text-gray-500">Loading pets...</p>
      ) : error ? (
        <p className="text-red-500">{error}</p>
      ) : availablePets.length === 0 ? (
        <p>No pets available 🐾</p>
      ) : (
        <div className="grid md:grid-cols-3 gap-6">

          {availablePets.map((pet) => (
            <div
              key={pet._id}
              className="bg-white p-4 rounded-xl shadow hover:scale-105 transition"
            >
              <img
                src={getImageUrl(pet.image)}
                alt={pet.name || "pet"}
                className="w-full h-40 object-cover rounded"
              />

              <h2 className="text-lg font-bold mt-2">
                {pet.name || "No Name"}
              </h2>

              <p className="text-sm text-gray-600">
                {pet.breed || "Unknown Breed"}
              </p>

              <p className="text-sm mt-1 text-blue-600 font-medium">
                {pet.status}
              </p>
            </div>
          ))}

        </div>
      )}

    </div>
  );
}

export default Pets;
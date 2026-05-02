import React, { useEffect, useState } from "react";
import axios from "axios";

const API_URL = "http://localhost:5000";

function Pets() {
  const [pets, setPets] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPets();
  }, []);

  const fetchPets = async () => {
    try {
      const res = await axios.get(`${API_URL}/api/pets`);
      console.log("PETS:", res.data);
      setPets(res.data || []);
    } catch (err) {
      console.error("Error fetching pets:", err);
    } finally {
      setLoading(false);
    }
  };

  // 🔥 IMAGE FIX FUNCTION
  const getImageUrl = (image) => {
    if (!image) return "https://via.placeholder.com/300";

    if (image.startsWith("http")) return image;

    const clean = image.startsWith("/") ? image.slice(1) : image;
    return `${API_URL}/${clean}`;
  };

  return (
    <div className="mt-20 p-10 bg-gray-100 min-h-screen">

      <h1 className="text-2xl font-bold mb-6">
        Available Pets 🐾
      </h1>

      {/* 🔥 LOADING */}
      {loading ? (
        <p className="text-gray-500">Loading pets...</p>
      ) : pets.length === 0 ? (
        <p>No pets available 🐾</p>
      ) : (
        <div className="grid md:grid-cols-3 gap-6">

          {pets.map((pet) => (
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
            </div>
          ))}

        </div>
      )}

    </div>
  );
}

export default Pets;
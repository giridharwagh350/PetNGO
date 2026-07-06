import React, { useState, useEffect, useCallback } from "react";
import PetCard from "../components/PetCard";
import HomeDashboard from "../components/HomeDashboard";
import img from "../image/homepage.png";
import { useNavigate } from "react-router-dom";
import axios from "axios";

const API_URL = "http://localhost:5000";

function Home() {
  const [pets, setPets] = useState([]);
  const [showAll, setShowAll] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const navigate = useNavigate();

  // ================= FETCH (FIXED) =================
  const fetchPets = useCallback(async () => {
    try {
      setError("");
      const res = await axios.get(`${API_URL}/api/pets`);

      console.log("API DATA 👉", res.data); // ✅ FIXED

      setPets(res.data || []); // ✅ FIXED HERE

    } catch (err) {
      console.error("Fetch Error:", err);
      setError("Failed to load pets ❌");
      setPets([]);
    } finally {
      setLoading(false);
    }
  }, []);

  // ================= INITIAL LOAD =================
  useEffect(() => {
    fetchPets();
  }, [fetchPets]);

  // ================= AUTO REFRESH =================
  useEffect(() => {
    const interval = setInterval(() => {
      fetchPets();
    }, 5000);

    return () => clearInterval(interval);
  }, [fetchPets]);

  // ================= IMAGE FIX =================
  const getImageUrl = (image) => {
    if (!image) return "https://via.placeholder.com/300";

    if (image.startsWith("http")) return image;

    const cleanPath = image.startsWith("/") ? image.slice(1) : image;

    return `${API_URL}/${cleanPath}`;
  };

  // ================= FILTER =================
  const validPets = pets.filter(
    (pet) =>
      pet &&
      pet.name &&
      pet.status &&
      pet.status.toLowerCase() === "available"
  );

  const adoptedCount = pets.filter(
    (pet) =>
      pet &&
      pet.status &&
      pet.status.toLowerCase() === "adopted"
  ).length;

  return (
    <div className="bg-gray-100 min-h-screen">

      {/* HERO */}
      <div className="relative h-[85vh] flex items-center">

        <img
          src={img}
          alt="Hero"
          className="absolute inset-0 w-full h-full object-cover"
        />

        <div className="absolute inset-0 bg-gradient-to-r from-white/70 to-transparent"></div>

        <div className="relative z-10 px-10 max-w-xl">

          <h1 className="text-5xl font-bold text-gray-800 leading-tight">
            Give Pets <span className="text-blue-600">A New Life 🐾</span>
          </h1>

          <p className="mt-6 text-gray-600 text-lg">
            <b><i>Every pet deserves love ❤️</i></b>
          </p>

          <button
            onClick={() => navigate("/pets")}
            className="mt-8 bg-blue-600 text-white px-6 py-3 rounded-xl shadow-lg hover:scale-105 transition"
          >
            Start Exploring →
          </button>

          {/* STATS */}
          <div className="mt-10 bg-white/40 backdrop-blur-lg p-6 rounded-xl shadow-lg flex gap-8">

            <div>
              <p className="text-xl font-bold">{validPets.length}</p>
              <p className="text-sm text-gray-600">Available</p>
            </div>

            <div>
              <p className="text-xl font-bold text-green-600">
                {adoptedCount}
              </p>
              <p className="text-sm text-gray-600">Adopted</p>
            </div>

            <div>
              <p className="text-xl font-bold text-blue-600">100%</p>
              <p className="text-sm text-gray-600">Trusted</p>
            </div>

          </div>

        </div>
      </div>

      {/* DASHBOARD */}
      <div className="px-10 py-8">
        <HomeDashboard />
      </div>

      {/* PET SECTION */}
      <div className="px-10 py-16">

        <div className="flex justify-between items-center mb-8">
          <h2 className="text-2xl font-semibold text-gray-800">
            Available Pets 🐾
          </h2>

          <button
            onClick={() => setShowAll(!showAll)}
            className="text-blue-600 hover:underline font-medium"
          >
            {showAll ? "Show Less ←" : "View All Pets →"}
          </button>
        </div>

        {loading ? (
          <p className="text-center text-gray-500">Loading pets...</p>
        ) : error ? (
          <p className="text-center text-red-500">{error}</p>
        ) : validPets.length === 0 ? (
          <p className="text-center text-gray-500">
            No pets available 😢
          </p>
        ) : (
          <div className="grid md:grid-cols-3 gap-8">

            {(showAll ? validPets : validPets.slice(0, 3)).map((pet) => (
              <PetCard
                key={pet._id}
                pet={{
                  ...pet,
                  image: getImageUrl(pet.image),
                }}
              />
            ))}

          </div>
        )}

      </div>

    </div>
  );
}

export default Home;
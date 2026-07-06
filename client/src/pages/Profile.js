import React, { useEffect, useState } from "react";
import axios from "axios";

function Profile() {
  const [user, setUser] = useState(null);
  const [pets, setPets] = useState([]);
  const [adoptions, setAdoptions] = useState([]); // ✅ NEW
  const [error, setError] = useState("");

  const token = localStorage.getItem("token");

  useEffect(() => {
    if (!token) {
      setError("Please login first ❌");
      return;
    }

    fetchProfile();
    fetchMyPets();
    fetchMyAdoptions(); // ✅ NEW

  }, []);

  // ================= PROFILE =================
  const fetchProfile = async () => {
    try {
      const res = await axios.get(
        '${process.env.REACT_APP_API_URL}/api/auth/profile',
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      setUser(res.data);

    } catch (err) {
      console.error("Profile Error:", err);
      setError("Failed to load profile ❌");
    }
  };

  // ================= MY PETS =================
  const fetchMyPets = async () => {
    try {
      const res = await axios.get(
        '${process.env.REACT_APP_API_URL}/api/pets/my',
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setPets(res.data);

    } catch (err) {
      console.error("MY PET ERROR:", err.response?.data || err);
    }
  };

  // ================= MY ADOPTIONS =================
  const fetchMyAdoptions = async () => {
    try {
      const res = await axios.get(
        '${process.env.REACT_APP_API_URL}/api/adoptions/my',
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setAdoptions(res.data);

    } catch (err) {
      console.error("ADOPTION ERROR:", err.response?.data || err);
    }
  };

  return (
    <div className="p-10 mt-20">

      {/* ERROR */}
      {error && (
        <p className="text-red-500 text-center mb-4">
          {error}
        </p>
      )}

      {/* PROFILE */}
      <div className="bg-white p-6 rounded-xl shadow mb-8">
        <h2 className="text-2xl font-bold mb-4">👤 Profile</h2>

        <p><b>Name:</b> {user?.name || "Loading..."}</p>
        <p><b>Email:</b> {user?.email || "Loading..."}</p>

        <button className="mt-4 bg-blue-600 text-white px-4 py-2 rounded">
          Update Profile
        </button>
      </div>

      {/* ================= MY PETS ================= */}
      <div>
        <h2 className="text-xl font-bold mb-4">🐾 My Pets</h2>

        <div className="grid md:grid-cols-3 gap-6">
          {pets.length > 0 ? (
            pets.map((pet) => (
              <div key={pet._id} className="bg-white p-4 rounded-xl shadow">

                <img
                  src={
                    pet.image
                      ? `http://localhost:5000${pet.image}`
                      : "https://via.placeholder.com/300"
                  }
                  alt={pet.name}
                  className="w-full h-48 object-cover"
                />

                <h3 className="text-lg font-bold mt-2">{pet.name}</h3>
                <p className="text-sm text-gray-600">{pet.breed}</p>

                <p className="text-sm mt-1">
                  Status: <b>{pet.status}</b>
                </p>

                <p className="text-sm">
                  Location: {pet.location || "N/A"}
                </p>

              </div>
            ))
          ) : (
            <p>No pets found 🐾</p>
          )}
        </div>
      </div>

      {/* ================= ADOPTIONS ================= */}
      {/* ================= ADOPTIONS ================= */}
<div className="mt-10">
  <h2 className="text-xl font-bold mb-4">
    🐾 My Adoption Requests
  </h2>

  {adoptions.length === 0 ? (
    <p className="text-gray-500">No adoption requests ❌</p>
  ) : (
    <div className="grid md:grid-cols-2 gap-6">

      {adoptions.map((a) => (
        <div key={a._id} className="bg-white p-4 rounded-xl shadow hover:shadow-lg transition">

          {/* 🔥 PET IMAGE */}
          <img
            src={
              a.petId?.image
                ? `http://localhost:5000${a.petId.image}`
                : "https://via.placeholder.com/300"
            }
            alt={a.petId?.name}
            className="w-full h-40 object-cover rounded"
          />

          {/* 🔥 PET DETAILS */}
          <h3 className="text-lg font-bold mt-2">
            {a.petId?.name || "No Name"}
          </h3>

          <p className="text-sm text-gray-600">
            Breed: {a.petId?.breed || "Unknown"}
          </p>

          <p className="text-sm text-gray-600">
            Location: {a.petId?.location || "N/A"}
          </p>

          {/* 🔥 STATUS */}
          <p className="mt-2">
            <b>Status:</b>{" "}
            <span
              className={
                a.status === "Approved"
                  ? "text-green-600 font-semibold"
                  : a.status === "Rejected"
                  ? "text-red-600 font-semibold"
                  : "text-yellow-600 font-semibold"
              }
            >
              {a.status}
            </span>
          </p>

          {/* 🔥 MESSAGE */}
          {a.message && (
            <p className="text-sm mt-2 text-gray-500">
              "{a.message}"
            </p>
          )}

          {/* 🔥 ADMIN NOTE */}
          {a.adminNote && (
            <p className="text-sm mt-2 text-gray-600">
              Note: {a.adminNote}
            </p>
          )}

        </div>
      ))}

    </div>
  )}
</div>

    </div>
  );
}

export default Profile;
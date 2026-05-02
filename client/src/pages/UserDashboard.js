import React, { useEffect, useState } from "react";
import axios from "axios";

function UserDashboard() {
  const [user, setUser] = useState(null);
  const [adoptions, setAdoptions] = useState([]);
  const [pets, setPets] = useState([]); // 🔥 FIX
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const storedUser = JSON.parse(localStorage.getItem("user"));
    setUser(storedUser);

    fetchMyAdoptions();
    fetchMyPets();
  }, []);

  // ================= ADOPTIONS =================
  const fetchMyAdoptions = async () => {
    try {
      const token = localStorage.getItem("token");

      const res = await axios.get(
        "http://localhost:5000/api/adoptions/my",
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      setAdoptions(res.data);

    } catch (err) {
      console.error("Adoption fetch error:", err);
    }
  };

  // ================= MY PETS =================
  const fetchMyPets = async () => {
    try {
      const token = localStorage.getItem("token");

      const res = await axios.get(
        "http://localhost:5000/api/pets/my",
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      setPets(res.data);

    } catch (err) {
      console.error("Pets fetch error:", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-10">
      <h1 className="text-2xl font-bold mb-4">
        User Dashboard 🐾
      </h1>

      {/* USER INFO */}
      <div className="mb-6">
        <p><b>Name:</b> {user?.name}</p>
        <p><b>Email:</b> {user?.email}</p>
      </div>

      {/* LOADING */}
      {loading ? (
        <p>Loading data...</p>
      ) : (
        <>
          {/* ================= ADOPTIONS ================= */}
          <h2 className="text-xl font-semibold mt-6 mb-3">
            My Adoptions 🐾
          </h2>

          {adoptions.length === 0 ? (
            <p>No adoption requests ❌</p>
          ) : (
            adoptions.map((a) => (
              <div key={a._id} className="bg-white p-4 mb-3 rounded shadow">
                <p><b>Pet:</b> {a.petId?.name}</p>
                <p><b>Status:</b> {a.status}</p>
              </div>
            ))
          )}

          {/* ================= MY PETS ================= */}
          <h2 className="text-xl font-semibold mt-6 mb-3">
            My Pets 🐶
          </h2>

          {pets.length === 0 ? (
            <p>No pets added ❌</p>
          ) : (
            pets.map((p) => (
              <div key={p._id} className="bg-white p-4 mb-3 rounded shadow">
                <p><b>Name:</b> {p.name}</p>
                <p><b>Status:</b> {p.status}</p>
              </div>
            ))
          )}
        </>
      )}
    </div>
  );
}

export default UserDashboard;
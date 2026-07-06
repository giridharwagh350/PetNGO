import React, { useEffect, useState } from "react";
import axios from "axios";
import { FaSearch } from "react-icons/fa";
import { useNavigate } from "react-router-dom";

function AdminDashboard() {
  const [pets, setPets] = useState([]);
  const [adoptions, setAdoptions] = useState([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  const navigate = useNavigate();

  const getToken = () => localStorage.getItem("token");

  // ================= FETCH PETS =================
  const fetchPets = async () => {
    try {
      const res = await axios.get(`${process.env.REACT_APP_API_URL}/api/pets`);
      setPets(res.data);
    } catch (err) {
      console.error("FETCH PET ERROR:", err);
    }
  };

  // ================= FETCH ADOPTIONS =================
  const fetchAdoptions = async () => {
    try {
      const token = getToken();

      const res = await axios.get(
        "http://localhost:5000/api/adoptions",
        {
          headers: {
            Authorization: `Bearer ${token}`, // 🔥 MUST
          },
        }
      );

      setAdoptions(res.data);

    } catch (err) {
      console.error("FETCH ADOPTION ERROR:", err.response?.data || err);
    }
  };

  // ================= LOAD =================
  useEffect(() => {
    fetchPets();
    fetchAdoptions();
  }, []);

  // ================= DELETE PET =================
  const deletePet = async (id) => {
    try {
      const token = getToken();

      await axios.delete(
        `http://localhost:5000/api/pets/${id}`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      fetchPets();

    } catch (err) {
      console.error("DELETE ERROR:", err);
    }
  };

  // ================= UPDATE STATUS =================
  const updateStatus = async (id, status) => {
    try {
      const token = getToken();

      await axios.put(
        `http://localhost:5000/api/adoptions/${id}`,
        { status },
        {
          headers: {
            Authorization: `Bearer ${token}`, // 🔥 FIX (VERY IMPORTANT)
          },
        }
      );

      alert("Updated ✅");

      // 🔥 REFRESH BOTH
      fetchAdoptions();
      fetchPets();

    } catch (err) {
      console.error("UPDATE ERROR:", err.response?.data || err);
    }
  };

  // ================= LOGOUT =================
  const handleLogout = () => {
    localStorage.clear();
    window.dispatchEvent(new Event("authChanged"));
    navigate("/login");
  };

  // ================= FILTER =================
  const filteredPets = pets.filter((pet) => {
    const name = pet.name || "";

    return (
      name.toLowerCase().includes(search.toLowerCase()) &&
      (statusFilter ? pet.status === statusFilter : true)
    );
  });

  return (
    <div className="flex min-h-screen bg-gray-100">

      {/* SIDEBAR */}
      <div className="w-64 bg-white shadow p-6 flex flex-col justify-between">
        <div>
          <h2 className="text-xl font-bold mb-6">🐾 PetCare</h2>

          <ul className="space-y-4 text-gray-600">
            <li className="font-semibold text-blue-600">Dashboard</li>
            <li>Animals</li>
            <li>Veterinary</li>
            <li>Campaigns</li>
            <li>Volunteers</li>
            <li>Donations</li>
          </ul>
        </div>

        <button
          onClick={handleLogout}
          className="bg-red-500 text-white p-2 rounded hover:bg-red-600"
        >
          Logout
        </button>
      </div>

      {/* MAIN */}
      <div className="flex-1 p-8">

        <h1 className="text-2xl font-bold mb-2">
          Animal Management 🐾
        </h1>

        <p className="text-gray-500 mb-6">
          Manage all animals in your NGO
        </p>

        {/* STATS */}
        <div className="grid grid-cols-4 gap-6 mb-6">

          <div className="bg-white p-4 rounded-xl shadow">
            <p>Total Animals</p>
            <h2 className="text-2xl font-bold">{pets.length}</h2>
          </div>

          <div className="bg-white p-4 rounded-xl shadow">
            <p>Available</p>
            <h2 className="text-2xl font-bold text-green-600">
              {pets.filter(p => p.status === "Available").length}
            </h2>
          </div>

          <div className="bg-white p-4 rounded-xl shadow">
            <p>Adopted</p>
            <h2 className="text-2xl font-bold text-blue-600">
              {pets.filter(p => p.status === "Adopted").length}
            </h2>
          </div>

          <div className="bg-white p-4 rounded-xl shadow">
            <p>In Treatment</p>
            <h2 className="text-2xl font-bold text-yellow-600">
              {pets.filter(p => p.status === "Treatment").length}
            </h2>
          </div>

        </div>

        {/* SEARCH */}
        <div className="bg-white p-4 rounded-xl shadow mb-6 flex gap-4">
          <div className="flex items-center bg-gray-100 px-3 rounded w-full">
            <FaSearch className="mr-2" />
            <input
              placeholder="Search pet..."
              className="bg-transparent w-full outline-none"
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <select
            className="border p-2 rounded"
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="">All Status</option>
            <option value="Available">Available</option>
            <option value="Adopted">Adopted</option>
            <option value="Treatment">Treatment</option>
          </select>
        </div>

        {/* PETS */}
        <div className="grid md:grid-cols-3 gap-6">
          {filteredPets.map((pet) => (
            <div key={pet._id} className="bg-white rounded-xl shadow overflow-hidden">

              <img
                src={
                  pet.image
                    ? `http://localhost:5000${pet.image}`
                    : "https://via.placeholder.com/300"
                }
                alt={pet.name}
                className="w-full h-48 object-cover"
              />

              <div className="p-4">
                <h3 className="font-bold">{pet.name}</h3>
                <p className="text-sm text-gray-500">{pet.breed}</p>

                <button
                  onClick={() => deletePet(pet._id)}
                  className="mt-3 w-full bg-red-500 text-white p-2 rounded"
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* ================= ADOPTIONS ================= */}
        <h2 className="text-xl font-bold mt-10">Adoption Requests 🐾</h2>

        {adoptions.length === 0 ? (
          <p className="text-gray-500 mt-4">
            No adoption requests found 😢
          </p>
        ) : (
          <div className="grid md:grid-cols-2 gap-4 mt-4">
            {adoptions.map((a) => (
              <div key={a._id} className="bg-white p-4 rounded shadow">

                <p><b>User:</b> {a.name}</p>
                <p><b>Email:</b> {a.email}</p>
                <p><b>Pet:</b> {a.petId?.name || "N/A"}</p>

                <p className="mt-2">
                  <b>Status:</b>{" "}
                  <span
                    className={
                      a.status === "Approved"
                        ? "text-green-600"
                        : a.status === "Rejected"
                        ? "text-red-600"
                        : "text-yellow-600"
                    }
                  >
                    {a.status}
                  </span>
                </p>

                <div className="flex gap-2 mt-3">
                  <button
                    onClick={() => updateStatus(a._id, "Approved")}
                    className="bg-green-600 text-white px-3 py-1 rounded"
                  >
                    Approve
                  </button>

                  <button
                    onClick={() => updateStatus(a._id, "Rejected")}
                    className="bg-red-600 text-white px-3 py-1 rounded"
                  >
                    Reject
                  </button>
                </div>

              </div>
            ))}
          </div>
        )}

      </div>
    </div>
  );
}

export default AdminDashboard;
import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { getPetById } from "../services/petService";

const API_URL = "http://localhost:5000";

function PetDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [pet, setPet] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [error, setError] = useState(null);

  // 🔥 FORM STATE
  const [form, setForm] = useState({
    name: "",
    email: "",
    message: ""
  });

  const [submitting, setSubmitting] = useState(false);

  // 🔥 FETCH PET
  useEffect(() => {
    const fetchPet = async () => {
      try {
        setLoading(true);

        const data = await getPetById(id);

        if (!data || typeof data !== "object") {
          setError("Pet not found ❌");
          return;
        }

        setPet(data);
      } catch (err) {
        console.error(err);
        setError("Failed to load pet ❌");
      } finally {
        setLoading(false);
      }
    };

    if (id) fetchPet();

    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [id]);

  // 🔥 IMAGE FIX
  const getImageUrl = (image) => {
    if (!image) return "https://via.placeholder.com/400";

    if (image.startsWith("http")) return image;

    return `${API_URL}${image}`;
  };

  // 🔥 HANDLE INPUT
  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  // 🔥 HANDLE ADOPTION SUBMIT
  const handleAdopt = async () => {
    if (!form.name || !form.email) {
      alert("Please fill all fields ❌");
      return;
    }

    try {
      setSubmitting(true);

      await fetch("http://localhost:5000/api/adoptions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          petId: pet._id,
          name: form.name,
          email: form.email,
          message: form.message
        })
      });

      alert("Request Sent 🚀");

      setForm({ name: "", email: "", message: "" });
      setShowModal(false);

    } catch (err) {
      console.error(err);
      alert("Failed to send request ❌");
    } finally {
      setSubmitting(false);
    }
  };

  // 🔥 STATES
  if (loading) {
    return <h1 className="text-center mt-10">Loading...</h1>;
  }

  if (error) {
    return <h1 className="text-center mt-10">{error}</h1>;
  }

  if (!pet) {
    return <h1 className="text-center mt-10">Pet Not Found ❌</h1>;
  }

  return (
    <div className="min-h-screen bg-gray-100 px-6 md:px-10 py-20">

      <div className="flex justify-center items-center pt-10">

        <div className="bg-white rounded-2xl shadow-xl max-w-4xl w-full overflow-hidden grid md:grid-cols-2">

          {/* IMAGE */}
          <img
            src={getImageUrl(pet?.image)}
            alt={pet?.name || "pet"}
            className="w-full h-72 md:h-full object-cover"
          />

          {/* DETAILS */}
          <div className="p-8">

            <h1 className="text-3xl font-bold text-gray-800">
              {pet?.name || "No Name"}
            </h1>

            <p className="text-gray-600 mt-2">
              Breed: {pet?.breed || "Unknown"}
            </p>

            <p className="text-gray-600 mt-1">
              Age: {pet?.age || "N/A"}
            </p>

            <p className="mt-4 text-gray-700">
              {pet?.description || "No description available."}
            </p>

            <span className="inline-block mt-4 bg-green-100 text-green-600 px-3 py-1 rounded-full text-sm">
              {pet?.status || "Available"} ✔
            </span>

            <div className="flex gap-4 mt-6 flex-wrap">

              <button
                onClick={() => setShowModal(true)}
                className="bg-blue-600 text-white px-6 py-3 rounded-xl hover:bg-blue-700 transition"
              >
                Adopt Now ❤️
              </button>

              <button
                onClick={() => navigate(-1)}
                className="bg-gray-200 text-gray-700 px-6 py-3 rounded-xl hover:bg-gray-300 transition"
              >
                ← Back
              </button>

            </div>

          </div>
        </div>
      </div>

      {/* 🔥 MODAL */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex justify-center items-center z-50">

          <div className="bg-white p-6 rounded-xl w-96 shadow-lg">

            <h2 className="text-xl font-bold mb-4">Adopt Request 🐾</h2>

            <input
              name="name"
              value={form.name}
              onChange={handleChange}
              className="w-full mb-3 p-2 border rounded"
              placeholder="Your Name"
            />

            <input
              name="email"
              value={form.email}
              onChange={handleChange}
              className="w-full mb-3 p-2 border rounded"
              placeholder="Email"
            />

            <textarea
              name="message"
              value={form.message}
              onChange={handleChange}
              className="w-full mb-3 p-2 border rounded"
              placeholder="Why do you want to adopt?"
            />

            <div className="flex justify-between">
              <button
                onClick={() => setShowModal(false)}
                className="bg-gray-400 text-white px-4 py-2 rounded"
              >
                Cancel
              </button>

              <button
                onClick={handleAdopt}
                disabled={submitting}
                className="bg-green-600 text-white px-4 py-2 rounded"
              >
                {submitting ? "Sending..." : "Submit"}
              </button>
            </div>

          </div>

        </div>
      )}

    </div>
  );
}

export default PetDetails;
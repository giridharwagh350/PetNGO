import React, { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

function AddPet() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: "",
    type: "",
    breed: "",
    age: "",
    description: "",
    location: ""
  });

  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState(null);
  const [loading, setLoading] = useState(false);

  // 🔥 HANDLE INPUT
  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  // 🔥 HANDLE IMAGE
  const handleImageChange = (e) => {
    const file = e.target.files[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      alert("Please select a valid image ❌");
      return;
    }

    setImage(file);
    setPreview(URL.createObjectURL(file));
  };

  // 🔥 CLEAN PREVIEW
  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview);
    };
  }, [preview]);

  // 🔥 SUBMIT
  const handleSubmit = async (e) => {
    e.preventDefault();

    const token = localStorage.getItem("token");

    if (!token) {
      alert("Please login first ❌");
      return;
    }

    if (!form.name || !form.type) {
      alert("Name & Type required ❌");
      return;
    }

    if (!image) {
      alert("Please upload image ❌");
      return;
    }

    try {
      setLoading(true);

      const formData = new FormData();

      Object.entries(form).forEach(([key, value]) => {
        formData.append(key, value);
      });

      formData.append("image", image);

      // 🔥 DEBUG
      console.log("Sending Data:", form);

      const res = await axios.post(
        '${process.env.REACT_APP_API_URL}/api/pets',
        formData,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      console.log("Response:", res.data);

      alert("Pet added successfully 🐾");

      // RESET FORM
      setForm({
        name: "",
        type: "",
        breed: "",
        age: "",
        description: "",
        location: ""
      });

      setImage(null);
      setPreview(null);

      // 🔥 DELAY NAVIGATION (important)
      setTimeout(() => {
        navigate("/profile");
      }, 500);

    } catch (err) {
      console.error("ERROR:", err.response?.data || err);

      alert(
        err.response?.data?.message ||
        err.response?.data ||
        "Failed to add pet ❌"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex justify-center items-center bg-gray-100 p-6">

      <form
        onSubmit={handleSubmit}
        className="bg-white p-8 rounded-2xl shadow-xl w-full max-w-lg"
      >

        <h2 className="text-2xl font-bold mb-6 text-center">
          Add Pet 🐾
        </h2>

        <input
          name="name"
          value={form.name}
          onChange={handleChange}
          placeholder="Pet Name"
          className="w-full mb-3 p-3 border rounded"
          required
        />

        <input
          name="type"
          value={form.type}
          onChange={handleChange}
          placeholder="Type (Dog/Cat)"
          className="w-full mb-3 p-3 border rounded"
          required
        />

        <input
          name="breed"
          value={form.breed}
          onChange={handleChange}
          placeholder="Breed"
          className="w-full mb-3 p-3 border rounded"
        />

        <input
          name="age"
          value={form.age}
          onChange={handleChange}
          placeholder="Age"
          className="w-full mb-3 p-3 border rounded"
        />

        <input
          name="location"
          value={form.location}
          onChange={handleChange}
          placeholder="Location"
          className="w-full mb-3 p-3 border rounded"
        />

        {/* IMAGE */}
        <input
          type="file"
          accept="image/*"
          onChange={handleImageChange}
          className="w-full mb-3 p-2 border rounded"
        />

        {/* PREVIEW */}
        {preview && (
          <img
            src={preview}
            alt="preview"
            className="w-full h-40 object-cover mb-3 rounded"
          />
        )}

        <textarea
          name="description"
          value={form.description}
          onChange={handleChange}
          placeholder="Description"
          className="w-full mb-3 p-3 border rounded"
        />

        <button
          disabled={loading}
          className="w-full bg-blue-600 text-white p-3 rounded-xl hover:bg-blue-700 transition"
        >
          {loading ? "Adding..." : "Add Pet"}
        </button>

      </form>

    </div>
  );
}

export default AddPet;
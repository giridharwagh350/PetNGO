import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import img from "../image/register.png";

function Register() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "", // 🔥 NEW
  });

  const [showPassword, setShowPassword] = useState(false); // 👁
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // 🔥 redirect if already logged in
  useEffect(() => {
    const token = localStorage.getItem("token");
    if (token) {
      navigate("/");
    }
  }, [navigate]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleRegister = async (e) => {
    e.preventDefault();

    if (loading) return;

    setError("");

    // 🔥 validation
    if (!form.name || !form.email || !form.password) {
      return setError("All fields required ❌");
    }

    if (form.password.length < 6) {
      return setError("Password must be at least 6 characters ❌");
    }

    if (form.password !== form.confirmPassword) {
      return setError("Passwords do not match ❌");
    }

    setLoading(true);

    try {
      await axios.post(`${process.env.REACT_APP_API_URL}/api/auth/register`, {
        name: form.name.trim(),
        email: form.email.trim(),
        password: form.password.trim(),
      });


      alert("Registered successfully 🎉");

      navigate("/login");

    } catch (err) {
      console.error(err);

      setError(
        err?.response?.data ||
        err?.response?.data?.message ||
        "Registration failed ❌"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative h-screen flex justify-center items-center">

      {/* BACKGROUND */}
      <img
        src={img}
        alt="bg"
        className="absolute w-full h-full object-cover"
      />

      {/* OVERLAY */}
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm"></div>

      {/* FORM */}
      <form
        onSubmit={handleRegister}
        className="relative z-10 bg-white/20 backdrop-blur-lg p-8 rounded-2xl shadow-xl w-96"
      >

        <h2 className="text-2xl font-bold mb-6 text-center text-white">
          Register 🐾
        </h2>

        {/* ERROR */}
        {error && (
          <p className="text-red-300 mb-3 text-sm text-center">
            {error}
          </p>
        )}

        {/* NAME */}
        <input
          name="name"
          value={form.name}
          onChange={handleChange}
          className="w-full mb-4 p-3 rounded bg-white/80 outline-none"
          placeholder="Name"
          required
        />

        {/* EMAIL */}
        <input
          type="email"
          name="email"
          value={form.email}
          onChange={handleChange}
          className="w-full mb-4 p-3 rounded bg-white/80 outline-none"
          placeholder="Email"
          required
        />

        {/* PASSWORD */}
        <div className="relative mb-4">
          <input
            type={showPassword ? "text" : "password"}
            name="password"
            value={form.password}
            onChange={handleChange}
            className="w-full p-3 rounded bg-white/80 outline-none"
            placeholder="Password"
            required
          />
          <span
            onClick={() => setShowPassword(!showPassword)}
            className="absolute right-3 top-3 cursor-pointer text-gray-600"
          >
            {showPassword ? "🙈" : "👁"}
          </span>
        </div>

        {/* CONFIRM PASSWORD */}
        <input
          type="password"
          name="confirmPassword"
          value={form.confirmPassword}
          onChange={handleChange}
          className="w-full mb-4 p-3 rounded bg-white/80 outline-none"
          placeholder="Confirm Password"
          required
        />

        {/* BUTTON */}
        <button
          disabled={loading}
          className={`w-full p-3 rounded-xl text-white transition ${
            loading
              ? "bg-gray-500 cursor-not-allowed"
              : "bg-green-600 hover:bg-green-700"
          }`}
        >
          {loading ? "Registering..." : "Register"}
        </button>

        {/* 🔥 LOGIN LINK */}
        <p className="text-center text-white mt-4 text-sm">
          Already have an account?{" "}
          <span
            onClick={() => navigate("/login")}
            className="underline cursor-pointer"
          >
            Login
          </span>
        </p>

      </form>
    </div>
  );
}

export default Register;
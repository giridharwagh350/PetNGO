import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { loginUser } from "../services/AuthService";
import img from "../image/login.png";

function Login() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false); // 🔥 NEW

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // 🔥 auto redirect if already logged in
  useEffect(() => {
    const token = localStorage.getItem("token");
    if (token) {
      navigate("/");
    }
  }, [navigate]);

  const handleLogin = async (e) => {
    e.preventDefault();

    if (loading) return; // 🔥 prevent double click

    setLoading(true);
    setError("");

    try {
      const res = await loginUser({
        email: email.trim(),
        password: password.trim(),
      });

      const { token, user } = res.data;

      // ✅ Save token + user
      localStorage.setItem("token", token);
      localStorage.setItem("user", JSON.stringify(user));

      // ✅ Notify navbar
      window.dispatchEvent(new Event("authChanged"));

      // ✅ Redirect based on role
      if (user.role === "admin") {
        navigate("/admindashboard");
      } else {
        navigate("/");
      }

    } catch (err) {
      console.error(err);

      setError(
        err?.response?.data ||
        err?.response?.data?.message ||
        "Invalid email or password ❌"
      );

    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative h-screen flex items-center justify-center">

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
        onSubmit={handleLogin}
        className="relative z-10 bg-white/20 backdrop-blur-lg p-8 rounded-2xl shadow-xl w-96"
      >
        <h2 className="text-2xl mb-6 text-center text-white font-bold">
          Login 🐾
        </h2>

        {/* ERROR */}
        {error && (
          <p className="text-red-300 mb-3 text-sm text-center">
            {error}
          </p>
        )}

        {/* EMAIL */}
        <input
          type="email"
          className="w-full mb-4 p-3 rounded bg-white/80 outline-none"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />

        {/* PASSWORD */}
        <div className="relative mb-4">
          <input
            type={showPassword ? "text" : "password"}
            className="w-full p-3 rounded bg-white/80 outline-none"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          {/* 👁 TOGGLE */}
          <span
            onClick={() => setShowPassword(!showPassword)}
            className="absolute right-3 top-3 cursor-pointer text-gray-600"
          >
            {showPassword ? "🙈" : "👁"}
          </span>
        </div>

        {/* BUTTON */}
        <button
          disabled={loading}
          className={`w-full p-3 rounded-xl text-white transition ${
            loading
              ? "bg-gray-500 cursor-not-allowed"
              : "bg-blue-600 hover:bg-blue-700"
          }`}
        >
          {loading ? "Logging in..." : "Login"}
        </button>

        {/* 🔥 REGISTER LINK */}
        <p className="text-center text-white mt-4 text-sm">
          Don’t have an account?{" "}
          <span
            onClick={() => navigate("/register")}
            className="underline cursor-pointer"
          >
            Register
          </span>
        </p>

      </form>
    </div>
  );
}

export default Login;
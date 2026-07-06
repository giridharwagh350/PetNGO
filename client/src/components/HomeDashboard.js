import React, { useState, useEffect } from "react";
import { FaHeart, FaTrophy, FaChartLine, FaUsers, FaPaw, FaDonate } from "react-icons/fa";

function HomeDashboard() {
  const [user, setUser] = useState(null);
  const [stats, setStats] = useState({
    totalDonations: 0,
    totalPets: 0,
    adoptedPets: 0,
    activeUsers: 0
  });

  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }

    // Simulate dashboard stats
    setStats({
      totalDonations: 125000,
      totalPets: 45,
      adoptedPets: 32,
      activeUsers: 1280
    });
  }, []);

  if (!user) {
    return (
      <div className="bg-white rounded-2xl shadow-xl p-6 mb-8">
        <div className="text-center">
          <FaHeart className="text-4xl text-blue-600 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-gray-800 mb-2">Welcome to Pet NGO</h3>
          <p className="text-gray-600 mb-4">Login to see your personalized dashboard</p>
          <button
            onClick={() => window.location.href = "/login"}
            className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition"
          >
            Login Now
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl shadow-xl p-6 mb-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-2xl font-bold text-gray-800">
            Welcome back, {user.name}! 👋
          </h3>
          <p className="text-gray-600">Here's your impact summary</p>
        </div>
        <div className="bg-gradient-to-r from-blue-500 to-purple-600 text-white px-4 py-2 rounded-lg">
          <FaTrophy className="inline mr-2" />
          Gold Donor
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-gradient-to-r from-green-500 to-green-600 rounded-xl p-4 text-white">
          <FaDonate className="text-2xl mb-2" />
          <h4 className="text-sm opacity-90">Total Donated</h4>
          <p className="text-xl font-bold">₹12,500</p>
        </div>

        <div className="bg-gradient-to-r from-blue-500 to-blue-600 rounded-xl p-4 text-white">
          <FaPaw className="text-2xl mb-2" />
          <h4 className="text-sm opacity-90">Pets Helped</h4>
          <p className="text-xl font-bold">8</p>
        </div>

        <div className="bg-gradient-to-r from-purple-500 to-purple-600 rounded-xl p-4 text-white">
          <FaChartLine className="text-2xl mb-2" />
          <h4 className="text-sm opacity-90">Impact Score</h4>
          <p className="text-xl font-bold">85%</p>
        </div>

        <div className="bg-gradient-to-r from-orange-500 to-orange-600 rounded-xl p-4 text-white">
          <FaHeart className="text-2xl mb-2" />
          <h4 className="text-sm opacity-90">Lives Changed</h4>
          <p className="text-xl font-bold">12</p>
        </div>
      </div>

      <div className="flex gap-4">
        <button
          onClick={() => window.location.href = "/userdashboard"}
          className="flex-1 bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 transition font-medium"
        >
          View Full Dashboard →
        </button>
        <button
          onClick={() => window.location.href = "/pets"}
          className="flex-1 bg-gray-100 text-gray-800 py-3 rounded-lg hover:bg-gray-200 transition font-medium"
        >
          Browse Pets 🐾
        </button>
      </div>
    </div>
  );
}

export default HomeDashboard;

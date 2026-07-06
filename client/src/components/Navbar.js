import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";

function Navbar() {
  const [user, setUser] = useState(null);
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();

  // ✅ Sync user from localStorage + listen for login/logout
  useEffect(() => {
    const updateUser = () => {
      const storedUser = localStorage.getItem("user");

      if (storedUser) {
        setUser(JSON.parse(storedUser));
      } else {
        setUser(null);
      }
    };

    const token = localStorage.getItem("token");

    if (token && !user) {
      const storedUser = localStorage.getItem("user");
      if (storedUser) {
        setUser(JSON.parse(storedUser));
      }
    };

    updateUser(); // ✅ run on page load

    window.addEventListener("authChanged", updateUser);

    return () => {
      window.removeEventListener("authChanged", updateUser);
    };
  }, []);

  // ✅ Logout function
  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    // notify app
    window.dispatchEvent(new Event("authChanged"));

    navigate("/");
  };

  return (
    <nav className="fixed top-0 left-0 w-full z-50 px-8 py-3 flex justify-between items-center bg-white/40 backdrop-blur-md shadow-sm">

      {/* LOGO */}
      <h1 className="text-xl font-bold text-blue-600">
        🐾 Pet NGO
      </h1>

      {/* MENU */}
      <div className="flex items-center gap-6">

        <Link to="/" className="hover:text-blue-600 font-medium">
          Home
        </Link>

        {/* ✅ IF LOGGED IN */}
        {user ? (
          <>
            <Link to="/map" className="hover:text-blue-600 font-medium">
              Map 🗺️
            </Link>

            <Link to="/userdashboard" className="hover:text-blue-600 font-medium">
              Dashboard
            </Link>

            <Link to="/add-pet" className="hover:text-blue-600 font-medium">
              Add Pet
            </Link>

            {/* PROFILE DROPDOWN */}
            <div className="relative">
              <button
                onClick={() => setOpen(!open)}
                className="bg-blue-600 text-white px-4 py-2 rounded-xl shadow hover:bg-blue-700 transition"
              >
                {user.name}
              </button>

              {open && (
                <div className="absolute right-0 mt-3 w-64 bg-white/80 backdrop-blur-xl rounded-2xl shadow-2xl p-4 border border-gray-200">

                  {/* USER INFO */}
                  <div className="flex items-center gap-3">

                    {/* Avatar */}
                    <div className="w-10 h-10 rounded-full bg-blue-600 flex items-center justify-center text-white font-bold">
                      {user.name?.charAt(0)}
                    </div>

                    <div>
                      <p className="font-semibold text-gray-800">
                        {user.name}
                      </p>
                      <p className="text-xs text-gray-500">
                        {user.email}
                      </p>
                    </div>
                  </div>

                  <hr className="my-3" />

                  {/* MENU ITEMS */}
                  <div className="flex flex-col gap-2">

                    <Link
                      to="/profile"
                      className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-blue-50 transition"
                    >
                      👤 <span>View Profile</span>
                    </Link>

                    {user?.role === 'admin' && (
                      <Link
                        to="/admindashboard"
                        className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-blue-50 transition"
                      >
                        🛠️ <span>Admin Dashboard</span>
                      </Link>
                    )}

                    <button
                      onClick={handleLogout}
                      className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-red-50 text-red-500 transition"
                    >
                      🚪 <span>Logout</span>
                    </button>

                  </div>
                </div>
              )}
            </div>
          </>
        ) : (
          /* ✅ IF NOT LOGGED IN */
          <>
            <Link
              to="/login"
              className="hover:text-blue-600 font-medium"
            >
              Login
            </Link>

            <Link
              to="/register"
              className="bg-blue-600 text-white px-4 py-2 rounded-xl shadow hover:bg-blue-700 transition"
            >
              Join
            </Link>
          </>
        )}

      </div>
    </nav>
  );
}

export default Navbar;
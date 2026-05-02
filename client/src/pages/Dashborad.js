import React, { useEffect, useState } from "react";
import axios from "axios";

function Dashboard() {
  const [adoptions, setAdoptions] = useState([]);

  useEffect(() => {
    const fetchData = async () => {
      const token = localStorage.getItem("token");

      const res = await axios.get(
        "http://localhost:5000/api/adoptions/my",
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      );

      setAdoptions(res.data);
    };

    fetchData();
  }, []);

  return (
    <div>
      <h2>My Adoptions 🐾</h2>

      {adoptions.map(a => (
        <div key={a._id}>
          {a.name} - {a.status}
        </div>
      ))}
    </div>
  );
}

export default Dashboard;
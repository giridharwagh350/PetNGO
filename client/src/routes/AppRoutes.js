import React from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";

import Home from "../pages/Home";
import Login from "../pages/Login";
import Register from "../pages/Register";
import UserDashboard from "../pages/UserDashboard";
import AdminDashboard from "../pages/AdminDashboard";
import PetDetails from "../pages/PetDetails";
import MapPage from "../pages/MapPage";
import AddPet from "../pages/AddPet";
import Profile from "../pages/Profile";
import Pets from "../pages/Pets";

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/userdashboard" element={<UserDashboard />} />
      <Route path="/admindashboard" element={<AdminDashboard />} />
      <Route path="/pet/:id" element={<PetDetails />} />
      <Route path="/map" element={<MapPage />} />
      <Route path="/add-pet" element={<AddPet />} />
      <Route path="/profile" element={<Profile />} />
      <Route path="/pets" element={<Pets />} />
    </Routes>
  );
}

export default AppRoutes;
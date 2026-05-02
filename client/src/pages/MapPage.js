import React from "react";
import { MapContainer, TileLayer, Marker } from "react-leaflet";
import "leaflet/dist/leaflet.css";

function MapPage() {
  return (
    <div className=" pt-20 p-10">
      <h1 className="text-2xl mb-4">Pets Near You 🐾</h1>

      <MapContainer
        center={[19.07, 72.87]}
        zoom={13}
        style={{ height: "500px", width: "100%" }}
      >
        <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
        <Marker position={[19.07, 72.87]} />
      </MapContainer>
    </div>
  );
}

export default MapPage;
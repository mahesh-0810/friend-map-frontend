"use client";

import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

// 1. Define the pin icon so Next.js doesn't lose the default marker image
const pinIcon = new L.Icon({
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});

export default function BasicMap() {
  // 2. Starting coordinates: [Latitude, Longitude] (Connaught Place, New Delhi)
  const centerPosition: [number, number] = [28.6315, 77.2167];

  return (
    <div className="h-[500px] w-full max-w-3xl overflow-hidden rounded-xl border border-gray-300 shadow-md">
      {/* 3. Main map wrapper */}
      <MapContainer
        center={centerPosition}
        zoom={14}
        className="h-full w-full"
      >
        {/* 4. Free map street tiles from OpenStreetMap */}
        <TileLayer
          attribution='&copy; OpenStreetMap contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {/* 5. A single marker pin at centerPosition */}
        <Marker position={centerPosition} icon={pinIcon}>
          <Popup>Hello! This is a Leaflet marker.</Popup>
        </Marker>
      </MapContainer>
    </div>
  );
}
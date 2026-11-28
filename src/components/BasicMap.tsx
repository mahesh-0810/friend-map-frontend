"use client";

import { useState } from "react";
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { error } from "console";
 
// Define the pin icon so Next.js doesn't lose the default marker image
const pinIcon = new L.Icon({
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});

// Helper component that smoothly slides the map camera when coordinates change
function RecenterMap({ position }: { position: [number, number] }) {
  const map = useMap();
  map.flyTo(position, 15);
  return null;
}

export default function BasicMap() {
  // Store coordinates in React state (starts at New Delhi)
  const [myPosition, setMyPosition] = useState<[number, number]>([28.6315, 77.2167]);
  const [statusMessage, setStatusMessage] = useState<string>("Click the button to find your location");

  // Function triggered when the user clicks the button
  const handleGetLocation = () => {
    // Check if the browser supports GPS/Geolocation
    if (!navigator.geolocation) {
      setStatusMessage("Geolocation is not supported by your browser.");
      return;
    }
    setStatusMessage("Locating you...");
    
    // Ask the browser for the user's current position
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const lat = position.coords.latitude;
        const lng = position.coords.longitude;

        setMyPosition([lat,lng]);
        setStatusMessage(`Found you! (${lat.toFixed(4)},${lng.toFixed(4)})`);
      },
      error => {
        setStatusMessage(`Error: ${error.message}`);
      }
    )
  }

  return (
    <div className="flex w-full max-w-3xl flex-col items-center gap-4">
      {/* Control Bar: Button + Status */}
      <div className="flex items-center gap-4">
        <button
        onClick={handleGetLocation}
        className="rounded-lg bg-blue-600 px-5 py-2.5 font-medium text-white shadow hover:bg-blue-700 active:scale-95">
          Share My Location
        </button>
        <span className=" text-sm text-gray-600">{statusMessage}</span>
      </div>
      {/* Map Box */}
      <div className="h-125 w-full max-w-3xl overflow-hidden rounded-xl border border-gray-300 shadow-md">
        {/*  Main map wrapper */}
        <MapContainer
          center={myPosition}
          zoom={14}
          className="h-full w-full"
        >
          {/* Free map street tiles from OpenStreetMap */}
          <TileLayer
            attribution='&copy; OpenStreetMap contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />

          {/* Moves camera smoothly whenever myPosition updates */}
          <RecenterMap position={myPosition} />

          {/* Marker now uses dynamic myPosition state */}
          <Marker position={myPosition} icon={pinIcon}>
            <Popup>You are here!</Popup>
          </Marker>
        </MapContainer>
      </div>
    </div>
  );
}
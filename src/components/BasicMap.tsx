"use client";

import { useState } from "react";
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { error } from "console";
 
// Define a TypeScript blueprint for a Friend object
interface Friend {
  id: string;
  name: string;
  lat: number;
  lng: number;
  lastUpdated: string;
  isGhostMode: boolean;
}

// Blue Pin For ME
const pinIcon = new L.Icon({
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});

//Green Pin so Friends look distinct from my mark
const FriendPinIcon = new L.Icon({
  iconUrl: "https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-green.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
})

// Sample friend data (later, this comes from your Express + PostgreSQL API)
const INITIAL_FRIENDS: Friend[] = [
  {
    id: "f1",
    name: "Aarav",
    lat: 28.6358,
    lng: 77.2245,
    lastUpdated: "2 mins ago",
    isGhostMode: false,
  },
  {
    id: "f2",
    name: "Priya",
    lat: 28.6262,
    lng: 77.2090,
    lastUpdated: "5 mins ago",
    isGhostMode: false,
  },
  {
    id: "f3",
    name: "Rohan (Hidden)",
    lat: 28.6129,
    lng: 77.2295,
    lastUpdated: "1 hour ago",
    isGhostMode: true, // Because this is true, Rohan will NOT appear on the map
  },
]

// Helper component that smoothly slides the map camera when coordinates change
function RecenterMap({ position }: { position: [number, number] }) {
  const map = useMap();
  map.flyTo(position, 15);
  return null;
}

export default function BasicMap() {
  // Store coordinates in React state (starts at New Delhi)
  const [myPosition, setMyPosition] = useState<[number, number]>([28.6315, 77.2167]);
  const [isGhostMode,setIsGhostMode] = useState<boolean>(false);
  const [friends] =useState<Friend[]>(INITIAL_FRIENDS);
  const [statusMessage, setStatusMessage] = useState<string>("Click the button to find your location");

  // Function triggered when the user clicks the button
  const handleGetLocation = () => {
    // Block location sharing if Ghost Mode is active
    if(isGhostMode) {
      setStatusMessage("Turn off Ghost Mode to share your location.");
      return;
    }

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
    );
  };
  
  // Toggle Ghost Mode on/off
  const handleToggleGhostMode = () => {
    const nextValue = !isGhostMode;
    setIsGhostMode(nextValue);
    setStatusMessage(
      nextValue ? "Ghost Mode ON: You are hidden from friends." : "Ghost Mode OFF: Visible to friends."
    );
  };

  // Filter out any friends who have Ghost Mode enabled
  const visibleFriends = friends.filter( friend => !friend.isGhostMode);

  return (
    <div className="flex w-full max-w-3xl flex-col items-center gap-4">
      {/* Control Bar */}
      <div className="flex flex-wrap items-center justify-center gap-3 ">
        <button
        onClick={handleGetLocation}
        disabled={isGhostMode}
        className={`rounded-lg px-5 py-2.5 font-medium text-white shadow transition ${isGhostMode ? "cursor-no-allowed bg-gray-400" : "bg-blue-600 hover:bg-blue-700 active:scale-95"}`}>
          Share My Location
        </button>

        {/* Ghost Mode Toggle Button */}
        <button onClick={handleToggleGhostMode} className={`rounded-lg border px-4 py-2.5 font-medium transition ${isGhostMode ? "border-purple-600 bg-purple-600 text-white" : "border-gray-300 bg-white text-gray-700 hover:bg-gray-100"}`}>
          {isGhostMode ? "👻 Ghost Mode: ON" : "👁️ Ghost Mode: OFF"}
        </button>
      </div>

      <p className=" text-sm text-gray-600">
        {statusMessage} • Showing {visibleFriends.length} active friend(s)
      </p>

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

          {/* 1. Render my marker ONLY if Ghost Mode is OFF */}
          {!isGhostMode && (
            <Marker position={myPosition} icon={pinIcon}>
              <Popup>
                <strong>You</strong> (Visible)
              </Popup>
            </Marker>
          )}

          {/* 2. Loop through visibleFriends and render a green marker for each */}
          {visibleFriends.map(friend => (
            <Marker 
              key={friend.id} 
              position={[friend.lat,friend.lng]}
              icon={FriendPinIcon}
            >
              <Popup>
                <div className="text-sm">
                  <p className="font-bold">{friend.name}</p>
                  <p className="text-gray-500">Updated {friend.lastUpdated}</p>
                </div>
              </Popup>
          </Marker>
          ))}
        </MapContainer>
      </div>
    </div>
  );
}
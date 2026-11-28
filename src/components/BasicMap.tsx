"use client";

import { useEffect, useState } from "react";
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { error } from "console";
import { BlockList } from "net";
 
// Backend service address
const API_BASE_URL = "http://localhost:5000/api";

// Define a TypeScript blueprint for a Friend object
// Matches the UserLocation interface on our Express backend
interface Friend {
  userId: string;
  name: string;
  lat: number;
  lng: number;
  isGhostMode: boolean;
  expiredAt: number | null;
  updatedAt: string;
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

// Helper component that smoothly slides the map camera when coordinates change
function RecenterMap({ position }: { position: [number, number] }) {
  const map = useMap();
  map.flyTo(position, 14);
  return null;
}

export default function BasicMap() {
  // Temporary user identity (we will replace this with real login/JWT later)
  const [myUserId] = useState<string>("user_mahesh");
  const [myName] = useState<string>("Mahesh");

  // Store coordinates in React state (starts at New Delhi)
  const [myPosition, setMyPosition] = useState<[number, number]>([28.6315, 77.2167]);
  const [isGhostMode,setIsGhostMode] = useState<boolean>(false);
  const [durationMinutes, setDurationMinutes] = useState<number>(60);//Default: 1 hour
  const [friends,setFriends] = useState<Friend[]>([]);
  const [statusMessage, setStatusMessage] = useState<string>("Ready");

  // Function to fetch visible friends from express backend
  const fetchFriends = async () => {
    try{
      const response = await fetch(`${API_BASE_URL}/locations/friends?userId=${myUserId}`);
      const data = await response.json();
      setFriends(data.friends || []);
    } catch (error) {
      console.error("Failed to fetch friends:", error);
      setStatusMessage("Could not connnect to backend server.")
    }
  };

  // Run fetchFriends automatically when the page first loads
  useEffect(() => {
    fetchFriends();
  },[]);

  // Helper function to POST your location & privacy state to Express
  const syncLocationToBackend =  async (
    lat: number,
    lng: number,
    ghostStatus: boolean,
    duration: number
  ) => {
    try {
      const response = await fetch(`${API_BASE_URL}/locations/me`,{
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          userId: myUserId,
          name: myName,
          lat,
          lng,
          isGhostMode: ghostStatus,
          durationMinutes: duration,
        }),
      });
      if (!response.ok) {
        throw new Error("Server failed to save location");
      }
    } catch (error) {
      console.error(error);
      setStatusMessage("Error saving Location to server.");
      return;
    }
  };

  // Function triggered when the user clicks the button
   // Grab GPS and send it to the backend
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

    setStatusMessage("Locating & saving to server...");
    
    // Ask the browser for the user's current position
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const lat = position.coords.latitude;
        const lng = position.coords.longitude;

        setMyPosition([lat,lng]);
        await syncLocationToBackend(lat,lng,false,durationMinutes);
        setStatusMessage(`Share with Friends (${durationMinutes === 0 ? "Indefinitely" : `${durationMinutes}m`})`);
      },
      error => {
        setStatusMessage(`GPS Error: ${error.message}`);
      }
    );
  };
  
  // Toggle Ghost Mode on/off and immediately inform the backend
  const handleToggleGhostMode = async () => {
    const nextValue = !isGhostMode;
    setIsGhostMode(nextValue);
    await syncLocationToBackend(myPosition[0], myPosition[1], nextValue, durationMinutes);
    setStatusMessage(
      nextValue ? "Ghost Mode ON (Saved to server)" : "Ghost Mode OFF (Visible again)"
    );
  };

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

      {/* Expiry Timer Dropdown */}
      <select 
      value={durationMinutes}
      onChange={(e) => setDurationMinutes(Number(e.target.value))}
      disabled={isGhostMode}
      className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-700">
        <option value={15}>Share for 15 mins</option>
        <option value={60}>Share for 1 hour</option>
        <option value={480}>Share for 8 hours</option>
        <option value={0}>Share Indefinitely</option>
      </select>

      {/* Ghost Mode Toggle Button */}
      <button onClick={handleToggleGhostMode} className={`rounded-lg border px-4 py-2.5 font-medium transition ${isGhostMode ? "border-purple-600 bg-purple-600 text-white" : "border-gray-300 bg-white text-gray-700 hover:bg-gray-100"}`}>
        {isGhostMode ? "👻 Ghost Mode: ON" : "👁️ Ghost Mode: OFF"}
      </button>

      {/* Manual Refresh Button for Friends */}
      <button
      onClick={fetchFriends}
      className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-700 hover:bg-gray-100"
      >
        🔄 Refresh Friends
      </button>
      </div>
      
      <p className=" text-sm text-gray-600">
        {statusMessage} • Showing {friends.length} active friend(s)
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
                <strong>{myName}</strong>(You)
              </Popup>
            </Marker>
          )}

          {/* 2. Loop through visibleFriends and render a green marker for each */}
          {/* Friends Fetched from Express Backend */}
          {friends.map(friend => (
            <Marker 
              key={friend.userId} 
              position={[friend.lat,friend.lng]}
              icon={FriendPinIcon}
            >
              <Popup>
                <div className="text-sm">
                  <p className="font-bold">{friend.name}</p>
                  <p className="text-gray-500">Updated: {new Date(friend.updatedAt).toLocaleTimeString()}</p>
                </div>
              </Popup>
          </Marker>
          ))}
        </MapContainer>
      </div>
    </div>
  );
}
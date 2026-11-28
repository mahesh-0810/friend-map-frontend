"use client";

import dynamic from "next/dynamic";

// Import BasicMap with SSR turned OFF so Next.js doesn't crash on the server
const BasicMap = dynamic(() => import("@/components/BasicMap"), {
  ssr: false,
  loading: () => <p className="text-gray-500">Loading map...</p>,
});

export default function HomePage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-6 bg-gray-50 p-6">
      <h1 className="text-2xl font-bold text-gray-800">
        My First Leaflet Map
      </h1>
      <BasicMap />
    </main>
  );
}
"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import VehicleForm from "../components/VehicleForm";
import License from "../components/License";
import ThemeToggle from "../components/ThemeToggle";
import { TripResult } from "../components/TripPlanner";

// Load TripPlanner + Map dynamically
const TripPlanner = dynamic(() => import("../components/TripPlanner"), { ssr: false });
const DynamicMap = dynamic(() => import("../components/MapComponent"), { ssr: false });

export default function Home() {
  const [tripResult, setTripResult] = useState<TripResult | null>(null);

  return (
    <div className="trip-planner-container-dark">
      {/* Sticky Header bar */}
      <header className="header-bar">
        <div className="header-title">
          <h2>EcoTravel</h2>
        </div>
        <div className="header-buttons">
          <ThemeToggle />
          <License />
        </div>
      </header>

      {/* Top panel: Select Vehicle + Choose Route */}
      <div className="top-panel">
        <div className="panel">
          <h2>Select Vehicle...</h2>
          <VehicleForm />
        </div>

        <div className="panel">
          <h2>Choose Route...</h2>
          <TripPlanner onTripPlanned={setTripResult} />
        </div>
      </div>

      {/* Results section */}
      {tripResult && (
        <div className="results-section">
          <h2 className="results-title">Trip Results</h2>
          <table className="results-table">
            <thead>
              <tr>
                <th>Distance (km)</th>
                <th>Duration (min)</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>{tripResult.distance.toFixed(2)}</td>
                <td>{tripResult.duration.toFixed(1)}</td>
              </tr>
            </tbody>
          </table>
        </div>
      )}

      {/* Map section */}
      <div className="map-section">
        <DynamicMap routeCoords={tripResult?.route || []} />
      </div>
    </div>
  );
}

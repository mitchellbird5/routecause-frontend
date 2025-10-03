"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import VehicleForm from "../components/VehicleForm";
import License from "../components/License";
import ThemeToggle from "../components/ThemeToggle";
import { TripResult } from "../types/trip.type";
import { Vehicle } from "../types/vehicle.type";

const TripPlanner = dynamic(() => import("../components/TripPlanner"), { ssr: false });
const DynamicMap = dynamic(() => import("../components/MapComponent"), { ssr: false });

export default function Home() {
  const [tripResult, setTripResult] = useState<TripResult | null>(null);
  const [selectedVehicle, setSelectedVehicle] = useState<Vehicle | undefined>(undefined);
  const [stopCoords, setStopCoords] = useState<[number, number][]>([]);
  const [hoveredStopIndex, setHoveredStopIndex] = useState<number | null>(null);

  return (
    <div className="trip-planner-container-dark">
      <header className="header-bar">
        <div className="header-title">
          <h2>EcoTravel</h2>
        </div>
        <div className="header-buttons">
          <ThemeToggle />
          <License />
        </div>
      </header>

      <div className="main-panel">
        <div className="left-panel">
          <div className="panel select-vehicle-panel">
            <h2>Select Vehicle...</h2>
            <VehicleForm onVehicleSelect={setSelectedVehicle} />
          </div>

          <div className="panel choose-route-panel">
            <h2>Choose Route...</h2>
            <TripPlanner
              selectedVehicle={selectedVehicle}
              onTripPlanned={setTripResult}
              onRouteChange={(route, stops) => {
                setTripResult((prev) => ({ ...prev, route }));
                setStopCoords(stops);
              }}
              hoveredStopIndex={hoveredStopIndex}
              setHoveredStopIndex={setHoveredStopIndex}
            />
          </div>
        </div>

        <div className="panel map-panel">
          <div className="map-section">
            <DynamicMap 
              routeCoords={tripResult?.route || []} 
              stopCoords={stopCoords} 
              hoveredStopIndex={hoveredStopIndex}
              setHoveredStopIndex={setHoveredStopIndex}
            />
          </div>
        </div>
      </div>

      <div className="results-section">
        <h2 className="results-title">Trip Results</h2>
        <table className="results-table">
          <thead>
            <tr>
              <th>Distance (km)</th>
              <th>Hours</th>
              <th>Minutes</th>
              <th>Fuel Used (L)</th>
              <th>CO₂ Emissions (kg)</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>{tripResult?.distance_km?.toFixed(2) ?? "-"}</td>
              <td>{tripResult?.hours ?? "-"}</td>
              <td>{tripResult?.minutes ?? "-"}</td>
              <td>{tripResult?.fuel_used_l?.toFixed(2) ?? "-"}</td>
              <td>{tripResult?.co2_kg?.toFixed(2) ?? "-"}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}

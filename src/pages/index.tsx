"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import VehicleForm from "../components/VehicleForm";
import License from "../components/License";
import ThemeToggle from "../components/ThemeToggle";
import { TripResult } from "../types/trip.type";
import { Vehicle } from "../types/vehicle.type";
import { 
  fetchTripResults,
  fetchGeocode 
} from "@/services/tripService";

const TripPlanner = dynamic(() => import("../components/TripPlanner"), { ssr: false });
const DynamicMap = dynamic(() => import("../components/MapComponent"), { ssr: false });

export default function Home() {
  const [tripResult, setTripResult] = useState<TripResult | null>(null);
  const [selectedVehicle, setSelectedVehicle] = useState<Vehicle | undefined>(undefined);
  const [stopCoords, setStopCoords] = useState<[number, number][]>([]);
  const [hoveredStopIndex, setHoveredStopIndex] = useState<number | null>(null);
  const [locations, setLocations] = useState<string[]>(["", ""]);

  const planTrip = async () => {
    if (!selectedVehicle) {
      alert("Please select a vehicle before planning a trip.");
      return;
    }

    try {
      const data = await fetchTripResults(
        locations,
        selectedVehicle.make,
        selectedVehicle.model,
        selectedVehicle.model_year,
        selectedVehicle.id
      );

      const coords = await Promise.all(
        locations.map(async (loc) => await fetchGeocode(loc))
      );

      setTripResult(data);
      setStopCoords(coords);
    } catch (e) {
      console.error("Trip planning error:", e);
    }
  };

  const clearTrip = () => {
    setLocations(["", ""]);
    setTripResult({ route: [] } as TripResult);
    setStopCoords([]);
  };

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
              locations={locations}
              setLocations={setLocations}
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
              onPlanTrip={planTrip}
              onClearTrip={clearTrip}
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

"use client";

import dynamic from "next/dynamic";
import { useState, useEffect, useCallback, useRef } from "react";
import VehicleForm from "../components/VehicleForm";
import License from "../components/License";
import ThemeToggle from "../components/ThemeToggle";
import { TripResult, StopCoords, Coordinate } from "../types/trip.type";
import { Vehicle } from "../types/vehicle.type";
import { 
  fetchTripResults,
  fetchGeocode,
  fetchReverseGeocode 
} from "@/services/tripService";

const TripPlanner = dynamic(() => import("../components/TripPlanner"), { ssr: false });
const DynamicMap = dynamic(() => import("../components/MapComponent"), { ssr: false });

export default function Home() {
  const [tripResult, setTripResult] = useState<TripResult | null>(null);
  const [selectedVehicle, setSelectedVehicle] = useState<Vehicle | undefined>(undefined);
  const [stopCoords, setStopCoords] = useState<StopCoords>([]);
  const [hoveredStopIndex, setHoveredStopIndex] = useState<number | null>(null);
  const [locations, setLocations] = useState<string[]>(["", ""]); // two empty inputs
  const [isDraggingMarker, setIsDraggingMarker] = useState<boolean>(false);
  const [shouldRecalculate, setShouldRecalculate] = useState(false);

  const debounceTimeout = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (shouldRecalculate && selectedVehicle && stopCoords.length > 1) {
      planTrip();
      setShouldRecalculate(false);
    }
  }, [shouldRecalculate, stopCoords, locations, selectedVehicle]);

  const updateLocationAndCoords = useCallback(async (index: number, val: string) => {
    setLocations((prev) => prev.map((loc, i) => (i === index ? val : loc)));

    if (debounceTimeout.current) {
      clearTimeout(debounceTimeout.current);
    }

    debounceTimeout.current = setTimeout(async () => {
      if (!val) {
        setStopCoords((prev) => prev.filter((_, i) => i !== index));
        return;
      }

      try {
        const coords = await fetchGeocode(val);
        setStopCoords((prev) => {
          const newCoords = [...prev];
          newCoords[index] = coords;
          return newCoords;
        });
        setShouldRecalculate(true);
      } catch (err) {
        console.error("Geocode failed", err);
      }
    }, 800);
  }, []);

  const addStop = () => {
    setLocations((prev) => [...prev, ""]);
  };

  useEffect(() => {
    setStopCoords((prev) => {
      const newCoords = [...prev];
      while (newCoords.length < locations.length) {
        newCoords.push([0, 0]);
      }
      while (newCoords.length > locations.length) {
        newCoords.pop();
      }
      return newCoords;
    });
  }, [locations.length]);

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
      setTripResult(data);
    } catch (e) {
      console.error("Trip planning error:", e);
    }
  };

  const clearTrip = () => {
    setLocations(["", ""]);
    setTripResult({ route: [] } as TripResult);
    setStopCoords([]);
  };

  const handleMarkerDragEnd = async (newPos: Coordinate, index: number) => {
    const updatedCoords = [...stopCoords];
    updatedCoords[index] = newPos;
    setStopCoords(updatedCoords);

    try {
      const newAddress = await fetchReverseGeocode(newPos[0], newPos[1]);
      setLocations((prev) =>
        prev.map((loc, i) => (i === index ? newAddress : loc))
      );
    } catch (err) {
      console.error("Reverse geocode failed", err);
    }
    setShouldRecalculate(true);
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
              locations={locations}
              setLocations={setLocations}
              hoveredStopIndex={hoveredStopIndex}
              isDraggingMarker={isDraggingMarker}
              onLocationChange={updateLocationAndCoords}
              addStop={addStop}
            />
          </div>
        </div>

        <div className="panel map-panel">
          <div className="map-section">
            <DynamicMap
              routeCoords={tripResult?.route || []}
              stopCoords={stopCoords}
              setStopCoords={setStopCoords}
              hoveredStopIndex={hoveredStopIndex}
              setHoveredStopIndex={setHoveredStopIndex}
              setIsDraggingMarker={setIsDraggingMarker}
              onPlanTrip={planTrip}
              onClearTrip={clearTrip}
              onMarkerDragEnd={handleMarkerDragEnd}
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

"use client";

import dynamic from "next/dynamic";
import { useState, useEffect, useCallback, useRef } from "react";
import VehicleForm from "../components/VehicleForm";
import License from "../components/License";
import ThemeToggle from "../components/ThemeToggle";
import { TripResult, Stops, Coordinate } from "../types/trip.type";
import { Vehicle } from "../types/vehicle.type";
import { fetchTripResults, fetchGeocode, fetchReverseGeocode } from "@/services/tripService";
import ResultsTable from "../components/ResultsTable";
import EmissionsComparison from "../components/EmissionsComparison";

const TripPlanner = dynamic(() => import("../components/TripPlanner"), { ssr: false });
const DynamicMap = dynamic(() => import("../components/MapComponent"), { ssr: false });

export default function Home() {
  const [tripResult, setTripResult] = useState<TripResult | null>(null);
  const [selectedVehicle, setSelectedVehicle] = useState<Vehicle | undefined>(undefined);
  const [stops, setStops] = useState<Stops>([
    { address: "", coords: [0, 0] },
    { address: "", coords: [0, 0] }
  ]);
  const [hoveredStopIndex, setHoveredStopIndex] = useState<number | null>(null);
  const [isDraggingMarker, setIsDraggingMarker] = useState(false);
  const [shouldRecalculate, setShouldRecalculate] = useState(false);
  const [routeValid, setRouteValid] = useState(true);
  const [hasPlannedRoute, setHasPlannedRoute] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  const debounceTimeout = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (shouldRecalculate && selectedVehicle && stops.length > 1) {
      const allValid = stops.every(stop => stop.coords[0] !== 0 && stop.coords[1] !== 0);
      setRouteValid(allValid);

      if (allValid) {
        planTrip();
        setHasPlannedRoute(true);
      } else {
        setHasPlannedRoute(false);
      }

      setShouldRecalculate(false);
    }
  }, [shouldRecalculate, stops, selectedVehicle]);

  const updateStop = useCallback(async (index: number, address: string) => {
    setStops(prev => {
      const newStops = [...prev];
      newStops[index] = { ...newStops[index], address };
      return newStops;
    });

    if (debounceTimeout.current) clearTimeout(debounceTimeout.current);

    debounceTimeout.current = setTimeout(async () => {
      if (!address) {
        setStops(prev => {
          const newStops = [...prev];
          newStops[index] = { ...newStops[index], coords: [0, 0] };
          return newStops;
        });
        return;
      }

      try {
        const coords = await fetchGeocode(address);
        setStops(prev => {
          const newStops = [...prev];
          newStops[index] = { address, coords };
          return newStops;
        });
        setShouldRecalculate(true);
      } catch (err) {
        console.error("Geocode failed", err);
      }
    }, 800);
  }, []);

  const addStop = () => {
    const middleIndex = stops.length - 1;
    const newStops = [...stops];
    newStops.splice(middleIndex, 0, { address: "", coords: [0, 0] });
    setStops(newStops);
  };

  const removeStop = (index: number) => {
    if (stops.length <= 2) {
      alert("Start and End point required.");
      return;
    }
    setStops(prev => prev.filter((_, i) => i !== index));
    setShouldRecalculate(true);
  };

  const reorderStops = (oldIndex: number, newIndex: number) => {
    const updated = [...stops];
    const [moved] = updated.splice(oldIndex, 1);
    updated.splice(newIndex, 0, moved);
    setStops(updated);

    if (updated.every(stop => stop.coords[0] !== 0 && stop.coords[1] !== 0)) {
      setShouldRecalculate(true);
    }
  };

  const planTrip = async () => {
    if (!selectedVehicle) {
      alert("Please select a vehicle before planning a trip.");
      return;
    }
    try {
      setLoading(true);
      const data = await fetchTripResults(
        stops.map(s => s.address),
        selectedVehicle.make,
        selectedVehicle.model,
        selectedVehicle.model_year,
        selectedVehicle.id
      );
      setTripResult(data);
    } catch (e) {
      console.error("Trip planning error:", e);
    } finally {
      setLoading(false);
    }
  };

  const clearTrip = () => {
    // Reset stops
    setStops([
      { address: "", coords: [0, 0] },
      { address: "", coords: [0, 0] }
    ]);

    // Reset trip results completely
    setTripResult(null);
  };

  const handleMarkerDragEnd = async (newPos: Coordinate, index: number) => {
    try {
      const newAddress = await fetchReverseGeocode(newPos[0], newPos[1]);
      setStops(prev => {
        const newStops = [...prev];
        newStops[index] = { address: newAddress, coords: newPos };
        return newStops;
      });
      setShouldRecalculate(true);
    } catch (err) {
      console.error("Reverse geocode failed", err);
    }
  };

  const shouldShowRouteWarning =
    stops.length >= 2 &&
    stops[0].coords[0] !== 0 &&
    stops[0].coords[1] !== 0 &&
    stops[stops.length - 1].coords[0] !== 0 &&
    stops[stops.length - 1].coords[1] !== 0 &&
    !routeValid;

  return (
    <div className="trip-planner-container-dark">
      <header className="header-bar">
        <div className="header-title"><h2>EcoTravel</h2></div>

        {/* Desktop buttons remain unchanged */}
        <div className="header-buttons">
          <ThemeToggle />
          <License />
        </div>

        {/* Mobile Hamburger button */}
        <button
          className="mobile-menu-button"
          onClick={() => setIsMobileMenuOpen(true)}
          aria-label="Open menu"
        >
          &#9776; {/* Unicode hamburger ≡ */}
        </button>
      </header>

      {/* Mobile Side Menu */}
      {isMobileMenuOpen && (
        <div className="mobile-side-menu-overlay" onClick={() => setIsMobileMenuOpen(false)}>
          <div className="mobile-side-menu" onClick={e => e.stopPropagation()}>
            <div className="mobile-side-menu-header">
              <button
                className="close-btn mobile-side-menu-close"
                onClick={() => setIsMobileMenuOpen(false)}
                aria-label="Close menu"
              >
                ✕
              </button>
            </ div>
            <div className="mobile-side-menu-buttons">
              <ThemeToggle />
              <License />
            </div>
          </div>
        </div>
      )}

      <div className="main-panel">
        <div className="left-panel">
          <div className="panel select-vehicle-panel">
            <h2>Select Vehicle...</h2>
            <VehicleForm onVehicleSelect={setSelectedVehicle} />
          </div>

          <div className="panel choose-route-panel">
            <h2>Choose Route...</h2>
            <TripPlanner
              stops={stops}
              hoveredStopIndex={hoveredStopIndex}
              isDraggingMarker={isDraggingMarker}
              loading={loading}
              onStopChange={updateStop}
              addStop={addStop}
              removeStop={removeStop}
              reorderStops={reorderStops}
            />
          </div>
        </div>

        <div className="panel map-panel">
          <div className="map-section">
            <DynamicMap
              routeCoords={tripResult?.route || []}
              stops={stops}
              shouldShowRouteWarning={shouldShowRouteWarning}
              setHoveredStopIndex={setHoveredStopIndex}
              setIsDraggingMarker={setIsDraggingMarker}
              onClearTrip={clearTrip}
              onMarkerDragEnd={handleMarkerDragEnd}
              loading={loading}
            />
          </div>
        </div>
      </div>

      <ResultsTable tripResult={tripResult} loading={loading} />

      {tripResult && (
        <section className="emissions-comparison-section">
          <h2>Emissions Comparison</h2>

          {loading ? (
            <div className="emissions-comparison-loading">
              <div className="spinner"></div>
            </div>
          ) : (
            <>
              <EmissionsComparison
                emissions={tripResult?.co2_kg || 0}
                column="category"
                filter="Food"
              />
              <EmissionsComparison
                emissions={tripResult?.co2_kg || 0}
                column="category"
                filter="Travel"
              />
              <EmissionsComparison
                emissions={tripResult?.co2_kg || 0}
                column="category"
                filter="Appliance"
              />
            </>
          )}
        </section>
      )}
    </div>
  );
}

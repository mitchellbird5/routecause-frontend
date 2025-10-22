"use client";

import dynamic from "next/dynamic";
import { useState, useEffect, useCallback, useRef } from "react";
import VehicleForm from "../components/VehicleForm";
import License from "../components/License";
import { TripResult, Stops } from "../types/trip.types";
import { Coordinates } from "../types/distance.types";
import { Vehicle } from "../types/vehicle.types";
import { fetchTripResults } from "@/services/tripService";
import { fetchGeocode, fetchReverseGeocode } from "@/services/geocodeService";
import ResultsTable from "../components/ResultsTable";
import EmissionsComparison from "../components/EmissionsComparison";
import { scrollToSection } from "@/utils/scroll";
import OptionsTab from "@/components/Options";
import { useStops } from "@/components/hooks/useStops";

const TripPlanner = dynamic(() => import("../components/TripPlanner"), { ssr: false });
const DynamicMap = dynamic(() => import("../components/MapComponent"), { ssr: false });

export default function Home() {
  // -------------------------------
  // STATE
  // -------------------------------
  const [tripResult, setTripResult] = useState<TripResult | null>(null);
  const [tripVersion, setTripVersion] = useState(0); // trigger scroll on route change
  const [selectedVehicle, setSelectedVehicle] = useState<Vehicle | undefined>(undefined);
  const [hoveredStopIndex, setHoveredStopIndex] = useState<number | null>(null);
  const [isDraggingMarker, setIsDraggingMarker] = useState(false);
  const [routeValid, setRouteValid] = useState(true);
  const [loading, setLoading] = useState(false);
  const [resultsLoaded, setResultsLoaded] = useState(false);
  const [emissionsLoaded, setEmissionsLoaded] = useState<Record<string, boolean>>({});
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false); 
  const [routePlotted, setRoutePlotted] = useState(false);
  const [autoScrollEnabled, setAutoScrollEnabled] = useState(true);

  const debounceTimeout = useRef<NodeJS.Timeout | null>(null);
  const resultsRef = useRef<HTMLDivElement | null>(null);

  const emissionCategories = ["Food", "Travel", "Appliance"];

  const {
    stops,
    setStops,
    shouldRecalculate,
    setShouldRecalculate,
    updateStop,
    addStop,
    removeStop,
    clearStop,
    reorderStops,
    clearTrip,
  } = useStops();

  // -------------------------------
  // CLEAR STOP AND RESULTS
  // -------------------------------
  const clearStopResults = (index: number) => {
    clearStop(index);
    setTripResult(null);
    setEmissionsLoaded({ Food: false, Travel: false, Appliance: false });
  }

  // -------------------------------
  // PLAN TRIP
  // -------------------------------
  const planTrip = useCallback(async () => {
    if (!selectedVehicle) {
      alert("Please select a vehicle before planning a trip.");
      return;
    }
    try {
      setResultsLoaded(false); // reset results loaded
      setEmissionsLoaded({});   // reset emissions loaded
      const data = await fetchTripResults(
        stops.map(s => s.address),
        selectedVehicle.make,
        selectedVehicle.model,
        selectedVehicle.model_year,
        selectedVehicle.id
      );
      setTripResult(data);
      setTripVersion(prev => prev + 1); // trigger scroll
    } catch (e) {
      console.error("Trip planning error:", e);
    } finally {
      setLoading(false);
    }
  }, [selectedVehicle, stops]);

  // -------------------------------
  // RECALCULATE TRIP WHEN STOPS/VEHICLE CHANGE
  // -------------------------------
  useEffect(() => {
    if (shouldRecalculate && selectedVehicle && stops.length > 1) {
      const allValid = stops.every(stop => stop.coords[0] !== 0 && stop.coords[1] !== 0);
      setRouteValid(allValid);

      if (allValid) {
        setLoading(true);
        planTrip();       
      }

      setShouldRecalculate(false);
    }
  }, [shouldRecalculate, stops, selectedVehicle, planTrip]);

  // -------------------------------
  // SCROLL TO RESULTS WHEN READY
  // -------------------------------
  useEffect(() => {
    if (!tripResult || !routePlotted) return;

    const allEmissionsReady =
      Object.values(emissionsLoaded).length > 0 &&
      Object.values(emissionsLoaded).every(Boolean);

    if (allEmissionsReady && autoScrollEnabled) {
      // slight delay for smoother transition
      const timeout = setTimeout(() => {
        scrollToSection(resultsRef.current, { offset: 8, smooth: true });
      }, 300);

      return () => clearTimeout(timeout);
    }
  }, [emissionsLoaded, tripVersion, tripResult, routePlotted]);

  // -------------------------------
  // HANDLE MARKER DRAG
  // -------------------------------
  const handleMarkerDragEnd = async (newPos: Coordinates, index: number) => {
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
    !routeValid &&
    !loading;

  const shouldShowVehicleWarning =
    !selectedVehicle &&
    stops.filter((s) => s.address.trim() !== "").length > 1;

  // -------------------------------
  // RENDER
  // -------------------------------
  return (
    <div className="trip-planner-container-dark">
      <header className="header-bar">
        <div className="header-title"><h2>EcoTravel</h2></div>
        <div className="header-buttons">
          <License />
          <OptionsTab 
            autoScrollEnabled={autoScrollEnabled} 
            setAutoScrollEnabled={setAutoScrollEnabled} 
          />
        </div>
        <button
          className="mobile-menu-button"
          onClick={() => setIsMobileMenuOpen(true)}
          aria-label="Open menu"
        >
          &#9776;
        </button>
      </header>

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
            </div>
            <div className="mobile-side-menu-buttons">
              <License />
              <OptionsTab 
                autoScrollEnabled={autoScrollEnabled} 
                setAutoScrollEnabled={setAutoScrollEnabled} 
              />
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
              clearStop={clearStopResults}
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
              shouldShowVehicleWarning={shouldShowVehicleWarning}
              setHoveredStopIndex={setHoveredStopIndex}
              setIsDraggingMarker={setIsDraggingMarker}
              onClearTrip={clearTrip}
              onMarkerDragEnd={handleMarkerDragEnd}
              loading={loading}
              onRoutePlotComplete={() => setRoutePlotted(true)}
            />
          </div>
        </div>
      </div>

      {(tripResult !== null || loading) && (
        <div ref={resultsRef}>
          <ResultsTable
            tripResult={tripResult}
            loading={loading}
            onLoaded={() => setResultsLoaded(true)}
          />

          <section className="emissions-comparison-section">
            <h2>Emissions Comparison</h2>
            {loading ? (
              <div className="emissions-comparison-loading">
                <div className="spinner"></div>
              </div>
            ) : (
              <>
                {emissionCategories.map(category => (
                  <EmissionsComparison
                    key={category}
                    emissions={tripResult?.co2_kg || 0}
                    column="category"
                    filter={category}
                    onLoaded={() =>
                      setEmissionsLoaded(prev => ({ ...prev, [category]: true }))
                    }
                  />
                ))}
              </>
            )}
          </section>
        </div>
      )}
    </div>
  );
}

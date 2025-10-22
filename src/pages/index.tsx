"use client";

import dynamic from "next/dynamic";
import { useState, useEffect, useRef } from "react";
import { Coordinates } from "../types/distance.types";
import { Vehicle } from "../types/vehicle.types";
import { fetchReverseGeocode } from "@/services/geocodeService";
import { useStops } from "@/components/hooks/useStops";
import { useTripPlanner } from "@/components/hooks/useTripPlanner";
import { useAutoScroll } from "@/components/hooks/useAutoScroll";
import HeaderBar from "../components/HeaderBar";
import { VehicleTripPanel } from "../components/VehicleTripPanel";
import ResultsSection from "@/components/ResultsSection";

const DynamicMap = dynamic(() => import("../components/MapComponent"), { ssr: false });

export default function Home() {
  // -------------------------------
  // STATE
  // -------------------------------
  const [selectedVehicle, setSelectedVehicle] = useState<Vehicle | undefined>(undefined);
  const [hoveredStopIndex, setHoveredStopIndex] = useState<number | null>(null);
  const [isDraggingMarker, setIsDraggingMarker] = useState(false);
  const [routeValid, setRouteValid] = useState(true);
  const [emissionsLoaded, setEmissionsLoaded] = useState<Record<string, boolean>>({});
  const [routePlotted, setRoutePlotted] = useState(false);
  const [autoScrollEnabled, setAutoScrollEnabled] = useState(true);

  const resultsRef = useRef<HTMLDivElement | null>(null);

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
    clearTripInputs,
  } = useStops();

  const { 
    tripResult, 
    loading, 
    tripVersion, 
    planTrip, 
    clearTripResults, 
    setLoading
  } = useTripPlanner();

  // -------------------------------
  // CLEAR STOP AND RESULTS
  // -------------------------------
  const clearStopResults = (index: number) => {
    clearStop(index);
    clearTripResults();
    setEmissionsLoaded({ Food: false, Travel: false, Appliance: false });
  };

  // -------------------------------
  // CLEAR ROUTE INPUTS AND RESULTS
  // -------------------------------
  const clearTrip = () => {
    clearTripInputs();
    clearTripResults();
  };

  // -------------------------------
  // RECALCULATE TRIP WHEN STOPS/VEHICLE CHANGE
  // -------------------------------
  useEffect(() => {
    if (shouldRecalculate && selectedVehicle && stops.length > 1) {
      const allValid = stops.every(stop => stop.coords[0] !== 0 && stop.coords[1] !== 0);
      setRouteValid(allValid);

      if (allValid) {
        setLoading(true);
        planTrip(stops, selectedVehicle);       
      }

      setShouldRecalculate(false);
    }
  }, [shouldRecalculate, stops, selectedVehicle, planTrip]);

  // -------------------------------
  // SCROLL TO RESULTS WHEN READY
  // -------------------------------
  useAutoScroll({
    tripResult,
    routePlotted,
    emissionsLoaded,
    autoScrollEnabled,
    resultsRef,
    tripVersion,
  });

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
      <HeaderBar autoScrollEnabled={autoScrollEnabled} setAutoScrollEnabled={setAutoScrollEnabled} />

      <div className="main-panel">
        <VehicleTripPanel
          stops={stops}
          hoveredStopIndex={hoveredStopIndex}
          isDraggingMarker={isDraggingMarker}
          loading={loading}
          updateStop={updateStop}
          addStop={addStop}
          removeStop={removeStop}
          clearStop={clearStopResults}
          reorderStops={reorderStops}
          setSelectedVehicle={setSelectedVehicle}
        />

        <div className="panel map-panel">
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

      {(tripResult !== null || loading) && (
        <ResultsSection
          tripResult={tripResult}
          loading={loading}
          emissionsLoaded={emissionsLoaded}
          setEmissionsLoaded={setEmissionsLoaded}
          resultsRef={resultsRef}
        />
      )}
    </div>
  );
}

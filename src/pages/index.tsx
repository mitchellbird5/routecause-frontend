"use client";

import dynamic from "next/dynamic";
import { useState, useEffect, useRef } from "react";
import { Coordinates } from "../types/distance.types";
import { Vehicle } from "../types/vehicle.types";
import { fetchReverseGeocode } from "@/services/geocodeService";
import { useStops } from "@/components/hooks/useStops";
import { useTripPlanner } from "@/components/hooks/useTripPlanner";
import { useAutoScroll } from "@/components/hooks/useAutoScroll";
import HeaderBar from "../components/header/HeaderBar";
import ResultsSection from "@/components/results/ResultsSection";
import { useMapState } from "@/components/hooks/useMap";
import { Stops } from "../types/trip.types";
import VehicleForm from "@/components/vehicle/VehicleForm";
import TripPlanner from "@/components/trip/TripPlanner";

const DynamicMap = dynamic(() => import("../components/results/MapComponent"), { ssr: false });

interface VehicleTripPanelProps {
  stops: Stops;
  hoveredStopIndex: number | null;
  isDraggingMarker: boolean;
  loading: boolean;
  updateStop: (index: number, address: string, coords?: Coordinates) => void;
  addStop: () => void;
  removeStop: (index: number) => void;
  clearStop: (index: number) => void;
  reorderStops: (oldIndex: number, newIndex: number) => void;
  setSelectedVehicle: (vehicle: Vehicle | undefined) => void;
}

export function VehicleTripPanel({
  stops,
  hoveredStopIndex,
  isDraggingMarker,
  loading,
  updateStop,
  addStop,
  removeStop,
  clearStop,
  reorderStops,
  setSelectedVehicle,
}: VehicleTripPanelProps) {
  return (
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
          clearStop={clearStop}
          reorderStops={reorderStops}
        />
      </div>
    </div>
  );
}

export default function Home() {
  // -------------------------------
  // STATE
  // -------------------------------
  const [selectedVehicle, setSelectedVehicle] = useState<Vehicle | undefined>(undefined);
  const [emissionsLoaded, setEmissionsLoaded] = useState<Record<string, boolean>>({});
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

  const {
    hoveredStopIndex,
    setHoveredStopIndex,
    isDraggingMarker,
    setIsDraggingMarker,
    routeValid,
    setRouteValid,
    routePlotted,
    setRoutePlotted
  } = useMapState();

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

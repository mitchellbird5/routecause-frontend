"use client";

import dynamic from "next/dynamic";
import { useState, useRef } from "react";
import { Vehicle } from "../types/vehicle.types";
import { useStops } from "@/hooks/useStops";
import { useTripPlanner } from "@/hooks/useTripPlanner";
import { useAutoScroll } from "@/hooks/useAutoScroll";
import HeaderBar from "../components/header/HeaderBar";
import ResultsSection from "@/components/results/ResultsSection";
import { useMapState } from "@/hooks/useMap";
import { VehicleTripPanel } from "@/components/panels/VehicleTripPanel";
import { getRouteWarning, getVehicleWarning } from "@/hooks/useWarnings";
import {
  createClearStopResults,
  createClearTrip,
  createHandleMarkerDragEnd,
} from "@/lib/tripHandlers";
import { useAutoRecalculate } from "@/hooks/useAutoRecalculate";

const DynamicMap = dynamic(() => import("../components/results/MapComponent"), { ssr: false });

export default function Home() {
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
    setLoading,
  } = useTripPlanner();

  const {
    hoveredStopIndex,
    setHoveredStopIndex,
    isDraggingMarker,
    setIsDraggingMarker,
    routeValid,
    setRouteValid,
    routePlotted,
    setRoutePlotted,
  } = useMapState();

  const clearStopResults = createClearStopResults(clearStop, clearTripResults, setEmissionsLoaded);
  const clearTrip = createClearTrip(clearTripInputs, clearTripResults);
  const handleMarkerDragEnd = createHandleMarkerDragEnd(setStops, setShouldRecalculate);

  useAutoRecalculate({
    shouldRecalculate,
    setShouldRecalculate,
    stops,
    selectedVehicle,
    setRouteValid,
    setLoading,
    planTrip,
  });

  useAutoScroll({
    tripResult,
    routePlotted,
    emissionsLoaded,
    autoScrollEnabled,
    resultsRef,
    tripVersion,
  });


  return (
    <div className="trip-planner-container-dark">
      <HeaderBar
        autoScrollEnabled={autoScrollEnabled}
        setAutoScrollEnabled={setAutoScrollEnabled}
      />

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
            shouldShowRouteWarning={getRouteWarning({ stops, routeValid, loading })}
            shouldShowVehicleWarning={getVehicleWarning({ selectedVehicle, stops })}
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
          setEmissionsLoaded={setEmissionsLoaded}
          resultsRef={resultsRef}
        />
      )}
    </div>
  );
}

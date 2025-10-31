"use client";

import { useMemo } from "react";
import dynamic from "next/dynamic";
import { useStops } from "@/hooks/useStops";
import { useTripPlanner } from "@/hooks/useTripPlanner";
import { useAutoScroll } from "@/hooks/useAutoScroll";
import HeaderBar from "../components/panels/HeaderBar";
import ResultsPanel from "@/components/panels/ResultsPanel";
import { useMapState } from "@/hooks/useMap";
import { VehicleTripPanel } from "@/components/panels/VehicleTripPanel";
import { getRouteWarning, getVehicleWarning } from "@/lib/useWarnings";
import {
  createClearStopResults,
  createClearTrip,
  createHandleMarkerDragEnd,
} from "@/lib/tripHandlers";
import { useAutoRecalculate } from "@/hooks/useAutoRecalculate";
import { useApiRateLimit } from "@/hooks/useApiRateLimit";
import { ApiRateWarning } from "@/components/warnings/ApiRateWarning";

const DynamicMap = dynamic(() => import("../components/results/MapComponent"), { ssr: false });

export default function Home() {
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
    geocodeRateLimitExceeded,
    geocodeRateLimitType,
    clearGeocodeRateLimit,
  } = useStops();

  const {
    tripResult,
    loading,
    tripVersion,
    planTrip,
    clearTripResults,
    setLoading,
    selectedVehicle,
    setSelectedVehicle,
    emissionsLoaded,
    setEmissionsLoaded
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

  const {
    rateLimitExceeded: reverseGeocodeRateLimitExceeded,
    rateLimitType: reverseGeocodeRateLimitType,
    triggerRateLimit: triggerReverseGeocodeRateLimit,
    clearRateLimit: clearReverseGeocodeRateLimit,
  } = useApiRateLimit();

  const handleMarkerDragEnd = useMemo(
    () =>
      createHandleMarkerDragEnd(
        setStops,
        setShouldRecalculate,
        triggerReverseGeocodeRateLimit
      ),
    [setStops, setShouldRecalculate, triggerReverseGeocodeRateLimit]
  );

  useAutoRecalculate({
    shouldRecalculate,
    setShouldRecalculate,
    stops,
    selectedVehicle,
    setRouteValid,
    setLoading,
    planTrip,
  });

  const { autoScrollEnabled, setAutoScrollEnabled, resultsRef } = useAutoScroll({
    tripResult,
    routePlotted,
    emissionsLoaded,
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

      <ResultsPanel
        tripResult={tripResult}
        loading={loading}
        setEmissionsLoaded={setEmissionsLoaded}
        resultsRef={resultsRef}
      />

      <ApiRateWarning
        exceeded={reverseGeocodeRateLimitExceeded}
        freq={reverseGeocodeRateLimitType}
        onClose={clearReverseGeocodeRateLimit}
      />

      <ApiRateWarning
        exceeded={geocodeRateLimitExceeded}
        freq={geocodeRateLimitType}
        onClose={clearGeocodeRateLimit}
      />
            
    </div>
  );
}

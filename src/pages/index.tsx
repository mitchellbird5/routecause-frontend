"use client";

import dynamic from "next/dynamic";
import { useState, useEffect, useRef } from "react";
import { Coordinates } from "../types/distance.types";
import { Vehicle } from "../types/vehicle.types";
import { fetchReverseGeocode } from "@/services/geocodeService";
import { useStops } from "@/hooks/useStops";
import { useTripPlanner } from "@/hooks/useTripPlanner";
import { useAutoScroll } from "@/hooks/useAutoScroll";
import HeaderBar from "../components/header/HeaderBar";
import ResultsSection from "@/components/results/ResultsSection";
import { useMapState } from "@/hooks/useMap";
import { VehicleTripPanel } from "@/components/panels/VehicleTripPanel";
import { getRouteWarning, getVehicleWarning } from "@/hooks/useWarnings";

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

  const clearStopResults = (index: number) => {
    clearStop(index);
    clearTripResults();
    setEmissionsLoaded({ Food: false, Travel: false, Appliance: false });
  };

  const clearTrip = () => {
    clearTripInputs();
    clearTripResults();
  };

  useEffect(() => {
    if (shouldRecalculate && selectedVehicle && stops.length > 1) {
      const allValid = stops.every(
        (stop) => stop.coords[0] !== 0 && stop.coords[1] !== 0
      );
      setRouteValid(allValid);

      if (allValid) {
        setLoading(true);
        planTrip(stops, selectedVehicle);
      }

      setShouldRecalculate(false);
    }
  }, [shouldRecalculate, stops, selectedVehicle, planTrip]);

  useAutoScroll({
    tripResult,
    routePlotted,
    emissionsLoaded,
    autoScrollEnabled,
    resultsRef,
    tripVersion,
  });

  const handleMarkerDragEnd = async (newPos: Coordinates, index: number) => {
    try {
      const newAddress = await fetchReverseGeocode(newPos[0], newPos[1]);
      setStops((prev) => {
        const newStops = [...prev];
        newStops[index] = { address: newAddress, coords: newPos };
        return newStops;
      });
      setShouldRecalculate(true);
    } catch (err) {
      console.error("Reverse geocode failed", err);
    }
  };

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

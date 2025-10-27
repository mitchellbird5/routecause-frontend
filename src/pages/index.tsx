"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef } from "react";

// ==== Types ====
import { Coordinates } from "@/types/distance.types";
import { Vehicle } from "@/types/vehicle.types";

// ==== Services ====
import { fetchReverseGeocode } from "@/services/geocodeService";

// ==== Zustand store ====
import { useTripStore } from "@/stores/useTripStore";

// ==== Hooks ====
import { useTripPlanner } from "@/hooks/useTripPlanner";
import { useAutoScroll } from "@/hooks/useAutoScroll";

// ==== Components ====
import HeaderBar from "@/components/header/HeaderBar";
import VehicleForm from "@/components/vehicle/VehicleForm";
import TripPlanner from "@/components/trip/TripPlanner";
import ResultsSection from "@/components/panels/ResultsPanel";

const DynamicMap = dynamic(() => import("@/components/results/MapComponent"), { ssr: false });

export default function Home() {
  const resultsRef = useRef<HTMLDivElement | null>(null);

  const {
    stops,
    hoveredStopIndex,
    isDraggingMarker,
    routeValid,
    routePlotted,
    loading,
    emissionsLoaded,
    selectedVehicle,
    setSelectedVehicle,
    setHoveredStopIndex,
    setIsDraggingMarker,
    setRouteValid,
    setRoutePlotted,
    setLoading,
    setEmissionsLoaded,
    updateStop,
    addStop,
    removeStop,
    clearStop,
    reorderStops,
    clearTrip,
    planTripIfValid,
    setPlanTrip,
  } = useTripStore();

  const { planTrip } = useTripPlanner();

  useEffect(() => {
    setPlanTrip(planTrip);
  }, [planTrip, setPlanTrip]);

  const clearStopResults = (index: number) => {
    clearStop(index);
    clearTrip();
    setEmissionsLoaded({ Food: false, Travel: false, Appliance: false });
  };

  const handleMarkerDragEnd = async (newPos: Coordinates, index: number) => {
    try {
      const newAddress = await fetchReverseGeocode(newPos[0], newPos[1]);
      updateStop(index, newAddress, newPos);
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
    !selectedVehicle && stops.filter((s) => s.address.trim() !== "").length > 1;

  useAutoScroll({
    tripResult: null,
    routePlotted,
    emissionsLoaded,
    autoScrollEnabled: true,
    resultsRef,
    tripVersion: 0,
  });

  useEffect(() => {
    planTripIfValid(stops, selectedVehicle);
    setRouteValid(stops.every((s) => s.coords[0] !== 0 && s.coords[1] !== 0));
  }, [stops, selectedVehicle, planTripIfValid, setRouteValid]);

  return (
    <div className="trip-planner-container-dark">
      <HeaderBar autoScrollEnabled={true} setAutoScrollEnabled={() => {}} />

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
          <DynamicMap
            routeCoords={[]} // replace with actual route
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

      <ResultsSection
        tripResult={null}
        loading={loading}
        emissionsLoaded={emissionsLoaded}
        setEmissionsLoaded={setEmissionsLoaded}
        resultsRef={resultsRef}
      />
    </div>
  );
}

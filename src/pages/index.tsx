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
import { useCurrency } from "@/hooks/useCurrency";
import { useFuelCost } from "@/hooks/useFuelCost";
import {
  createClearStopResults,
  createClearTrip,
  createHandleMarkerDragEnd,
} from "@/lib/tripHandlers";
import { useAutoRecalculate } from "@/hooks/useAutoRecalculate";
import { useVehicleLoading } from "@/hooks/useVehicleLoading";
import { useResults } from "@/hooks/useResults";
import { useCategorisedRoute } from "@/hooks/useCategorisedRoute";

const DynamicMap = dynamic(() => import("../components/panels/MapPanel"), { ssr: false });

export default function Home() {
  const {
    vehicleLoading,
    setVehicleLoading,
    selectedVehicles,
    addVehicle,
    removeVehicle,
    clearVehicles
  } = useVehicleLoading();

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
    clearTripInputs
  } = useStops();

  const {
    tripResult,
    tripLoading,
    tripVersion,
    planTrip,
    clearTripResults,
    setTripLoading,
    emissionsLoaded,
    setEmissionsLoaded,
  } = useTripPlanner();

  const {
    hoveredStopIndex,
    setHoveredStopIndex,
    isDraggingMarker,
    setIsDraggingMarker,
    routePlotted,
    setRoutePlotted,
  } = useMapState();

  const {
    currency,
    updateCurrency,
  } = useCurrency();

  const { fuelCost, setValidFuelCost, onClearFuelCost } = useFuelCost();

  const clearStopResults = createClearStopResults(clearStop, clearTripResults, setEmissionsLoaded);
  const clearTrip = createClearTrip(clearTripInputs, clearTripResults);

  const handleMarkerDragEnd = useMemo(
    () =>
      createHandleMarkerDragEnd(
        setStops,
        setShouldRecalculate
      ),
    [
      setStops, 
      setShouldRecalculate, 
    ]
  );

  useAutoRecalculate({
    shouldRecalculate,
    setShouldRecalculate,
    stops,
    setTripLoading,
    planTrip,
  });

  const { autoScrollEnabled, setAutoScrollEnabled, resultsRef } = useAutoScroll({
    tripResult,
    routePlotted,
    emissionsLoaded,
    tripVersion,
  });

  const results = useResults(
    tripResult,
    selectedVehicles,
    parseInt(fuelCost, 10)
  )

  const {useCategories, setUseCategories} = useCategorisedRoute();

  return (
    <div className="trip-planner-container-dark">
      <HeaderBar
        autoScrollEnabled={autoScrollEnabled}
        setAutoScrollEnabled={setAutoScrollEnabled}
        useCategories={useCategories}
        setUseCategories={setUseCategories}
        currency={currency}
        updateCurrency={updateCurrency}
      />

      <div className="main-panel">
        <VehicleTripPanel
          stops={stops}
          hoveredStopIndex={hoveredStopIndex}
          isDraggingMarker={isDraggingMarker}
          tripLoading={tripLoading}
          addVehicle={addVehicle}
          removeVehicle={removeVehicle}
          clearVehicles={clearVehicles}
          selectedVehicles={selectedVehicles}
          vehicleLoading={vehicleLoading}
          setVehicleLoading={setVehicleLoading}
          updateStop={updateStop}
          addStop={addStop}
          removeStop={removeStop}
          clearStop={clearStopResults}
          reorderStops={reorderStops}
          currency={currency}
          fuelCost={fuelCost}
          setFuelCost={setValidFuelCost}
          onClearFuelCost={onClearFuelCost}
        />

        <div className="panel map-panel">
          <DynamicMap
            routeCoords={tripResult?.route || []}
            wayCategoryValues={useCategories? tripResult?.wayCategory.values : undefined}
            stops={stops}
            setHoveredStopIndex={setHoveredStopIndex}
            isDraggingMarker={isDraggingMarker}
            setIsDraggingMarker={setIsDraggingMarker}
            onClearTrip={clearTrip}
            onMarkerDragEnd={handleMarkerDragEnd}
            tripLoading={tripLoading}
            onRoutePlotComplete={() => setRoutePlotted(true)}
          />
        </div>
      </div>

      <ResultsPanel
        tripResult={tripResult}
        results={results}
        loading={tripLoading}
        setEmissionsLoaded={setEmissionsLoaded}
        resultsRef={resultsRef}
        costEntered={fuelCost!=""}
        currency={currency}
      />
            
    </div>
  );
}

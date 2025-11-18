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
import { getRouteWarning, getVehicleWarning } from "@/lib/useWarnings";
import {
  createClearStopResults,
  createClearTrip,
  createHandleMarkerDragEnd,
} from "@/lib/tripHandlers";
import { useAutoRecalculate } from "@/hooks/useAutoRecalculate";
import { useApiRateLimit } from "@/hooks/useApiRateLimit";
import { ApiRateWarning } from "@/components/warnings/ApiRateWarning";
import { useUnexpectedError } from "@/hooks/useUnexpectedError";
import { UnexpectedErrorWarning } from "@/components/warnings/UnexpectedError";
import { useVehicleLoading } from "@/hooks/useVehicleLoading";
import { useResults } from "@/hooks/useResults";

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
    clearTripInputs,
    geocodeRateLimit,
    clearGeocodeRateLimit,
    unexpectedError : geocodeUnexpectedError,
    setUnexpectedError : setGeocodeUnexpectedError,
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
    tripRateLimit,
    clearTripRateLimit, 
    outOfBoundsMessage,
    unexpectedError : tripUnexpectedError,
    setUnexpectedError : setTripUnexpectedError,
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

  const {
    currency,
    updateCurrency,
  } = useCurrency();

  const { fuelCost, setFuelCost, onClearFuelCost } = useFuelCost();

  const clearStopResults = createClearStopResults(clearStop, clearTripResults, setEmissionsLoaded);
  const clearTrip = createClearTrip(clearTripInputs, clearTripResults);

  const {
    rateLimit: reverseGeocodeRateLimit,
    triggerRateLimit: triggerReverseGeocodeRateLimit,
    clearRateLimit: clearReverseGeocodeRateLimit,
  } = useApiRateLimit();

  const {
    unexpectedError: reverseGeocodeUnexpectedError,
    setUnexpectedError: setReverseGeocodeUnexpectedError,
  } = useUnexpectedError();

  const handleMarkerDragEnd = useMemo(
    () =>
      createHandleMarkerDragEnd(
        setStops,
        setShouldRecalculate,
        triggerReverseGeocodeRateLimit,
        setReverseGeocodeUnexpectedError
      ),
    [
      setStops, 
      setShouldRecalculate, 
      triggerReverseGeocodeRateLimit, 
      setReverseGeocodeUnexpectedError
    ]
  );

  useAutoRecalculate({
    shouldRecalculate,
    setShouldRecalculate,
    stops,
    setRouteValid,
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

  return (
    <div className="trip-planner-container-dark">
      <HeaderBar
        autoScrollEnabled={autoScrollEnabled}
        setAutoScrollEnabled={setAutoScrollEnabled}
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
          setFuelCost={setFuelCost}
          onClearFuelCost={onClearFuelCost}
        />

        <div className="panel map-panel">
          <DynamicMap
            routeCoords={tripResult?.route || []}
            stops={stops}
            shouldShowRouteWarning={getRouteWarning({ stops, routeValid, tripLoading })}
            shouldShowVehicleWarning={getVehicleWarning({ selectedVehicles, stops })}
            outOfBoundsMessage={outOfBoundsMessage}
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
        currency={currency}
      />

      <ApiRateWarning
        limitFreq={reverseGeocodeRateLimit?.limitFreq}
        timeToResetMs={reverseGeocodeRateLimit?.timeToResetMs}
        onClose={clearReverseGeocodeRateLimit}
      />

      <ApiRateWarning
        limitFreq={geocodeRateLimit?.limitFreq}
        timeToResetMs={geocodeRateLimit?.timeToResetMs}
        onClose={clearGeocodeRateLimit}
      />

      <ApiRateWarning
        limitFreq={tripRateLimit?.limitFreq}
        timeToResetMs={tripRateLimit?.timeToResetMs}
        onClose={clearTripRateLimit}
      />

      {(geocodeUnexpectedError || tripUnexpectedError || reverseGeocodeUnexpectedError) && (
        <UnexpectedErrorWarning
          onClose={() => {
            if (geocodeUnexpectedError) setGeocodeUnexpectedError(false);
            if (tripUnexpectedError) setTripUnexpectedError(false);
            if (reverseGeocodeUnexpectedError) setReverseGeocodeUnexpectedError(false);
          }}
        />
      )}
            
    </div>
  );
}

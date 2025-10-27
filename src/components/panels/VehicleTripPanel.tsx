"use client";

import VehicleForm from "@/components/vehicle/VehicleForm";
import TripPlanner from "@/components/trip/TripPlanner";
import { useStopsStore } from "@/stores/useStopsStore";
import { useVehicleStore } from "@/stores/useVehicleStore";
import { useMapStore } from "@/stores/useMapStore";
import { useTripActionsStore } from "@/stores/useTripActionsStore";

export default function VehicleTripPanel() {
  const { stops, updateStop, addStop, removeStop, clearStop, reorderStops } = useStopsStore();
  const { selectedVehicle, setSelectedVehicle } = useVehicleStore();
  const { hoveredStopIndex, setHoveredStopIndex, isDraggingMarker } = useMapStore();
  const { loading, clearTrip } = useTripActionsStore();

  const clearStopResults = (index: number) => {
    clearStop(index);
    clearTrip();
  };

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
          clearStop={clearStopResults}
          reorderStops={reorderStops}
        />
      </div>
    </div>
  );
}

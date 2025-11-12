import { Stops } from "@/types/trip.types";
import { Coordinates } from "@/types/distance.types";
import VehicleForm from "@/components/vehicle/VehicleForm";
import TripPlanner from "@/components/trip/TripPlanner";
import { Vehicle } from "@/types/vehicle.types";
import FuelCostForm from "../cost/FuelCostForm";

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
  currency: string;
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
  currency
}: VehicleTripPanelProps) {
  return (
    <div className="left-panel">
      <div className="panel select-vehicle-panel">
        <h2>Select Vehicle...</h2>
        <VehicleForm onVehicleSelect={setSelectedVehicle} />
      </div>

      <div className="panel fuel-cost-panel">
        <h2>Enter Fuel Cost...</h2>
        <FuelCostForm currency={currency} />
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
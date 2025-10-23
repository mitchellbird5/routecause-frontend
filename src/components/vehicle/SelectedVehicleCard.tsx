"use client";

import { Vehicle } from "../../types/vehicle.types";

interface SelectedVehicleCardProps {
  vehicle: Vehicle;
  onClear: () => void;
}

export function SelectedVehicleCard({ vehicle, onClear }: SelectedVehicleCardProps) {
  return (
    <div className="selected-vehicle-card">
      <div className="selected-vehicle-header">
        <div className="selected-vehicle-title">Selected Vehicle</div>
        <button 
          className="close-btn selected-vehicle-clear-btn" 
          onClick={onClear}
          aria-label="Clear selected vehicle"
        >
          ✕
        </button>
      </div>

      <div className="selected-vehicle-details">
        <p className="selected-vehicle-bold-text">
          {vehicle.make} {vehicle.model} ({vehicle.model_year})
        </p>
        <p>Fuel: {vehicle.fuel_type}</p>
        <p>Transmission: {vehicle.transmission}</p>
        <p>Cylinders: {vehicle.cylinders}</p>
        <p>Engine Size: {vehicle.engine_size}</p>
      </div>
    </div>
  );
}

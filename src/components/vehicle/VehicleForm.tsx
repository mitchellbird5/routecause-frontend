"use client";

import { useState } from "react";
import { VehicleSearchInputs } from "./VehicleSearchInputs";
import { VehicleOverlay } from "./VehicleOverlay";
import { SelectedVehicleCard } from "./SelectedVehicleCard";
import { fetchVehicles } from "../../services/vehicleService";
import { Vehicle, VehicleFormProps } from "../../types/vehicle.types";

function VehicleForm({ onVehicleSelect }: VehicleFormProps) {
  const [make, setMake] = useState("");
  const [model, setModel] = useState("");
  const [year, setYear] = useState("");
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [selectedVehicle, setSelectedVehicle] = useState<Vehicle | null>(null);
  const [showModel, setShowModel] = useState(false);

  const searchVehicles = async () => {
    const results = await fetchVehicles(make, model, year);
    setVehicles(results);
    setShowModel(true);
  };

  const handleSelectVehicle = (vehicle: Vehicle) => {
    setSelectedVehicle(vehicle);
    onVehicleSelect?.(vehicle);
    setShowModel(false);
  };

  const clearSelectedVehicle = () => {
    setSelectedVehicle(null);
    onVehicleSelect?.(undefined);
  };

  return (
    <div className="vehicle-form-section form-group">
      <VehicleSearchInputs
        make={make}
        setMake={setMake}
        model={model}
        setModel={setModel}
        year={year}
        setYear={setYear}
        onSearch={searchVehicles}
      />

      {selectedVehicle && (
        <SelectedVehicleCard
          vehicle={selectedVehicle}
          onClear={clearSelectedVehicle}
        />
      )}

      {showModel && (
        <VehicleOverlay
          vehicles={vehicles}
          onSelectVehicle={handleSelectVehicle}
          onClose={() => setShowModel(false)}
        />
      )}
    </div>
  );
}

export default VehicleForm;

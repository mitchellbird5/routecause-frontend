"use client";

import { useState } from "react";
import { VehicleSearchInputs } from "./VehicleSearchInputs";
import { VehicleOverlay } from "./VehicleOverlay";
import { SelectedVehicleCard } from "./SelectedVehicleCard";
import { fetchVehicles } from "../../services/vehicleService";
import { Vehicle, VehicleFormProps } from "../../types/vehicle.types";
import { useApiRateLimit } from "@/hooks/useApiRateLimit";
import { ApiRateWarning } from "@/components/warnings/ApiRateWarning";
import { useUnexpectedError } from "@/hooks/useUnexpectedError";
import { UnexpectedErrorWarning } from "@/components/warnings/UnexpectedError";

function VehicleForm({ onVehicleSelect }: VehicleFormProps) {
  const [make, setMake] = useState("");
  const [model, setModel] = useState("");
  const [year, setYear] = useState("");
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [selectedVehicle, setSelectedVehicle] = useState<Vehicle | null>(null);
  const [showModel, setShowModel] = useState(false);

  const {
    rateLimit: vehicleRateLimit,
    triggerRateLimit: triggerVehicleRateLimit,
    clearRateLimit: clearVehicleRateLimit,
  } = useApiRateLimit();

  const {
    unexpectedError,
    setUnexpectedError,
  } = useUnexpectedError();

  const searchVehicles = async () => {
    try {
      const results = await fetchVehicles(make, model, year);
      if (results.length === 1 && results[0].rateLimit) {
        triggerVehicleRateLimit(results[0].rateLimit);
        return;
      }
      if (results.length === 1 && results[0].id === 0 && results[0].make === "") {
        setUnexpectedError(true);
        return;
      }
      setVehicles(results);
      setShowModel(true);
      setUnexpectedError(false)
    } catch (error) {
      console.error("Vehicle search error:", error);
      setUnexpectedError(true);
    }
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
    <div className="vehicle-form-section">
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

      <ApiRateWarning
        limitFreq={vehicleRateLimit?.limitFreq}
        timeToResetMs={vehicleRateLimit?.timeToResetMs}
        onClose={clearVehicleRateLimit}
      />

      {unexpectedError && (
        <UnexpectedErrorWarning
          onClose={() => setUnexpectedError(false)}
        />
      )}
    </div>
  );
}

export default VehicleForm;

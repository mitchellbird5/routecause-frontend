"use client";

import { useState } from "react";
import { VehicleSearchInputs } from "./VehicleSearchInputs";
import { VehicleOverlay } from "./VehicleOverlay";
import { SelectedVehicleCard } from "./SelectedVehicleCard";
import { fetchVehicles } from "../../services/vehicleService";
import { Vehicle } from "../../types/vehicle.types";
import { useApiRateLimit } from "@/hooks/useApiRateLimit";
import { ApiRateWarning } from "@/components/warnings/ApiRateWarning";
import { useUnexpectedError } from "@/hooks/useUnexpectedError";
import { UnexpectedErrorWarning } from "@/components/warnings/UnexpectedError";

interface VehicleFormProps {
  onVehicleSelect?: (vehicle: Vehicle | undefined) => void;
  vehicleLoading: boolean;
  setVehicleLoading: (loading: boolean) => void;
}

function VehicleForm({ 
  onVehicleSelect,
  vehicleLoading,
  setVehicleLoading, 
}: VehicleFormProps) {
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
      setVehicleLoading(true);
      setShowModel(true);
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
      setUnexpectedError(false)
    } catch (error) {
      console.error("Vehicle search error:", error);
      setUnexpectedError(true);
    } finally {
      setVehicleLoading(false);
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

  const clearInput = (key: string) => {
    if (key === 'make') {
      setMake("");
    }
    if (key === 'model') {
      setModel("");
    }
    if (key === 'year') {
      setYear("");
    }
  }

  return (
    <div className="vehicle-form-section relative">
      <VehicleSearchInputs
        make={make}
        setMake={setMake}
        model={model}
        setModel={setModel}
        year={year}
        setYear={setYear}
        onSearch={searchVehicles}
        onClear={clearInput}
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
          vehicleLoading={vehicleLoading}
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

"use client";
import { useState } from "react";
import { fetchVehicles } from "../services/vehicleService";
import { Vehicle } from "../types/vehicle.type";
import { Builder } from "@builder.io/react";

export interface VehicleFormProps {
  onVehicleSelect?: (vehicle: Vehicle) => void;
}

function VehicleForm({ onVehicleSelect }: VehicleFormProps) {
  const [make, setMake] = useState("");
  const [model, setModel] = useState("");
  const [year, setYear] = useState("");
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [selectedVehicleId, setSelectedVehicleId] = useState<number | null>(null);

  const searchVehicles = async () => {
    const results = await fetchVehicles(make, model, year);
    setVehicles(results);
  };

  const handleSelectVehicle = (vehicle: Vehicle) => {
    setSelectedVehicleId(vehicle.id);
    onVehicleSelect?.(vehicle);
  };

  return (
    <div className="vehicle-form-section">
      <div className="input-column">
        <input
          placeholder="Make"
          value={make}
          onChange={(e) => setMake(e.target.value)}
          className="vehicle-input standard-input"
        />
        <input
          placeholder="Model"
          value={model}
          onChange={(e) => setModel(e.target.value)}
          className="vehicle-input standard-input"
        />
        <input
          placeholder="Year"
          value={year}
          onChange={(e) => setYear(e.target.value)}
          className="vehicle-input standard-input"
        />
        <button className="vehicle-search-button" onClick={searchVehicles}>
          Search
        </button>
      </div>

      {vehicles.map((v) => (
        <div key={v.id} className="vehicle-list-item">
          <input
            type="radio"
            name="vehicle"
            value={v.id}
            checked={selectedVehicleId === v.id}
            onChange={() => handleSelectVehicle(v)}
          />
          {v.make} | {v.model} | {v.model_year}
        </div>
      ))}
    </div>
  );
}

export default VehicleForm;

Builder.registerComponent(VehicleForm, {
  name: "Vehicle Form",
  inputs: [
    { name: "onVehicleSelect", type: "event" }
  ],
});

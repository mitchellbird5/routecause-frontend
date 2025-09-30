"use client";
import { useState } from "react";
import { fetchVehicles } from "../services/vehicleService";
import { Vehicle } from "../types/vehicle.type";
import { Builder } from "@builder.io/react";

function VehicleForm() {
  const [make, setMake] = useState("");
  const [model, setModel] = useState("");
  const [year, setYear] = useState("");
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [selectedVehicleId, setSelectedVehicleId] = useState<number | null>(null);

  const searchVehicles = async () => {
    const results = await fetchVehicles(make, model, year);
    setVehicles(results);
  };

  return (
    <div className="vehicle-form-section">
      <h2>Select Vehicle...</h2>
      <div className="vehicle-input-row">
        <input
          placeholder="Make"
          value={make}
          onChange={(e) => setMake(e.target.value)}
          className="vehicle-input"
        />
        <input
          placeholder="Model"
          value={model}
          onChange={(e) => setModel(e.target.value)}
          className="vehicle-input"
        />
        <input
          placeholder="Year"
          value={year}
          onChange={(e) => setYear(e.target.value)}
          className="vehicle-input"
        />
        <button className="vehicle-search-button" onClick={searchVehicles}>Search</button>
      </div>
      {vehicles.map((v) => (
        <div key={v.id} className="vehicle-list-item">
          <input
            type="radio"
            name="vehicle"
            value={v.id}
            checked={selectedVehicleId === v.id}
            onChange={() => {
              setSelectedVehicleId(v.id);
              window.localStorage.setItem("selectedVehicle", JSON.stringify(v));
            }}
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
});

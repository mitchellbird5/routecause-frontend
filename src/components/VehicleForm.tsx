import { useState } from "react";
import { fetchVehicles } from "../services/vehicleService";
import { Vehicle } from "../types/vehicle.type";

export default function VehicleForm() {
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
    <div>
      <h2>Step 1: Search Vehicles</h2>
      <input placeholder="Make" value={make} onChange={(e) => setMake(e.target.value)} />
      <input placeholder="Model" value={model} onChange={(e) => setModel(e.target.value)} />
      <input placeholder="Year" value={year} onChange={(e) => setYear(e.target.value)} />
      <button onClick={searchVehicles}>Search</button>

      <h3>Results:</h3>
      {vehicles.length === 0 && <p>No vehicles found</p>}
      {vehicles.map((v) => (
        <div key={v.id}>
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
          {v.make} | {v.model} | {v.model_year} | {v.transmission} | {v.fuel_type} | {v.cylinders} cyl | {v.engine_size}L
        </div>
      ))}
    </div>
  );
}

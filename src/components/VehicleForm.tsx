"use client";
import { useState } from "react";
import { fetchVehicles } from "../services/vehicleService";
import { Vehicle } from "../types/vehicle.types";
import { Search, Check } from "lucide-react";

export interface VehicleFormProps {
  onVehicleSelect?: (vehicle: Vehicle | undefined) => void;
}

function VehicleForm({ onVehicleSelect }: VehicleFormProps) {
  const [make, setMake] = useState("");
  const [model, setModel] = useState("");
  const [year, setYear] = useState("");
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [selectedVehicleId, setSelectedVehicleId] = useState<number | null>(null);
  const [selectedVehicle, setSelectedVehicle] = useState<Vehicle | null>(null);
  const [showModel, setShowModel] = useState(false);
  const [filterText, setFilterText] = useState("");

  const searchVehicles = async () => {
    const results = await fetchVehicles(make, model, year);
    setVehicles(results);
    setShowModel(true);
    setFilterText("");
  };

  const handleSelectVehicle = (vehicle: Vehicle) => {
    setSelectedVehicleId(vehicle.id);
    setSelectedVehicle(vehicle); // store selected vehicle
    onVehicleSelect?.(vehicle);
    setShowModel(false);
  };

  const filteredVehicles = vehicles.filter(
    (v) =>
      v.make.toLowerCase().includes(filterText.toLowerCase()) ||
      v.model.toLowerCase().includes(filterText.toLowerCase()) ||
      v.model_year.toString().includes(filterText) ||
      v.fuel_type.toLowerCase().includes(filterText.toLowerCase()) ||
      v.transmission.toLowerCase().includes(filterText.toLowerCase())
  );

  return (
    <div className="vehicle-form-section form-group">
      {/* INPUT ROW */}
      <div className="vehicle-input-row form-row">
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
      </div>

      {/* SEARCH BUTTON */}
      <div className="form-button-group">
        <button className="vehicle-search-button button" onClick={searchVehicles}>
          <Search size={20} className="lucide-icon" />
        </button>
      </div>

      {selectedVehicle && (
        <div className="selected-vehicle-card">
          <div className="selected-vehicle-header">
            <div className="selected-vehicle-title">Selected Vehicle</div>
            <button
              className="close-btn selected-vehicle-clear-btn"
              onClick={() => {
                setSelectedVehicle(null);
                setSelectedVehicleId(null);
                onVehicleSelect?.(undefined);
              }}
            >
              ✕
            </button>
          </div>

          <div className="selected-vehicle-details">
            <p className="selected-vehicle-bold-text">
              {selectedVehicle.make} {selectedVehicle.model} ({selectedVehicle.model_year})
            </p>
            <p>Fuel: {selectedVehicle.fuel_type}</p>
            <p>Transmission: {selectedVehicle.transmission}</p>
            <p>Cylinders: {selectedVehicle.cylinders}</p>
            <p>Engine Size: {selectedVehicle.engine_size}</p>
          </div>
        </div>
      )}



      {/* VEHICLE MODEL */}
      {showModel && (
        <div className="vehicle-overlay">
          <div className="vehicle-model-panel form-group">
            <div className="vehicle-model-header">
              <h3 className="vehicle-model-title">Select a Vehicle</h3>
              <button
                className="close-btn vehicle-model-close-btn"
                onClick={() => setShowModel(false)}
                aria-label="Close"
              >
                ✕
              </button>
            </div>

            <input
              placeholder="Search vehicles..."
              value={filterText}
              onChange={(e) => setFilterText(e.target.value)}
              className="vehicle-input model-search-input"
            />

            <div className="vehicle-list">
              {filteredVehicles.length > 0 ? (
                filteredVehicles.map((v) => (
                  <div
                    key={v.id}
                    className="vehicle-list-item"
                    onClick={() => setSelectedVehicleId(v.id)}
                  >
                    <input
                      type="radio"
                      name="vehicle"
                      value={v.id}
                      checked={selectedVehicleId === v.id}
                      onChange={() => setSelectedVehicleId(v.id)}
                    />
                    <div className="vehicle-details">
                      <strong>
                        {v.make} {v.model} ({v.model_year})
                      </strong>
                      <p>Fuel: {v.fuel_type}</p>
                      <p>Transmission: {v.transmission}</p>
                      <p>Cylinders: {v.cylinders}</p>
                      <p>Engine Size: {v.engine_size}</p>
                    </div>
                  </div>
                ))
              ) : (
                <p>No vehicles found.</p>
              )}
            </div>

            {filteredVehicles.length > 0 ? (
              <div className="vehicle-confirm-button">
                <button
                  className="button"
                  onClick={() => {
                    const vehicle = vehicles.find((v) => v.id === selectedVehicleId);
                    if (vehicle) {
                      handleSelectVehicle(vehicle);
                    }
                  }}
                >
                  <Check size={20} className="lucide-icon"/>
                </button>
              </div>
            ) : (
              <></>
            )
            }
          </div>
        </div>
      )}
    </div>
  );
}

export default VehicleForm;
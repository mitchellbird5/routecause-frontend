"use client";

import { Search } from "lucide-react";

interface VehicleSearchInputsProps {
  make: string;
  setMake: (v: string) => void;
  model: string;
  setModel: (v: string) => void;
  year: string;
  setYear: (v: string) => void;
  onSearch: () => void;
}

export function VehicleSearchInputs({
  make,
  setMake,
  model,
  setModel,
  year,
  setYear,
  onSearch,
}: VehicleSearchInputsProps) {
  return (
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

      <div>
        <button 
          className="vehicle-search-button button" 
          onClick={onSearch}
          aria-label="Search button"
        >
          <Search size={20} className="lucide-icon" />
        </button>
      </div>
    </div>
  );
}

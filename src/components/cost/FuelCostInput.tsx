"use client";

interface FuelCostInputProps {
  cost: string;
  setCost: (v: string) => void;
}

export function FuelCost({
  cost,
  setCost
}: FuelCostInputProps) {
  return (
    <div className="vehicle-input-row form-row">
      <input
        placeholder="Fuel Cost"
        value={cost}
        onChange={(e) => setCost(e.target.value)}
        className="vehicle-input standard-input"
      />
    </div>
  );
}

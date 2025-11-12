"use client";

interface FuelCostInputProps {
  cost: string;
  setCost: (v: string) => void;
  currency: string;
}

export function FuelCost({
  cost,
  setCost,
  currency
}: FuelCostInputProps) {
  return (
    <div className="fuel-input-row">
      <div className="fuel-input">
        <input
          placeholder="Fuel Cost"
          value={cost}
          onChange={(e) => setCost(e.target.value)}
          className="standard-input"
        />
      </div>
      <button
        className="fuel-consumption-label"
        aria-label="Fuel Consumption label"
        type="button"
      >
        {currency} / L
      </button>
    </div>

  );
}

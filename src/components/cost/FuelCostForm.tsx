"use client";

interface FuelCostFormProps {
  currency: string;
  fuelCost: string;
  setFuelCost: (v: string) => void;
}

function FuelCostForm({
  currency,
  fuelCost,
  setFuelCost
}: FuelCostFormProps) {
  return (
    <div className="vehicle-form-section form-group">
      <div className="fuel-input-row">
        <div className="fuel-input">
          <input
            placeholder="Fuel Cost"
            value={fuelCost}
            onChange={(e) => setFuelCost(e.target.value)}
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
    </div>
  );
}

export default FuelCostForm;
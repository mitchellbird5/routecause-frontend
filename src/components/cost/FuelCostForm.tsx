"use client";

import { useState } from "react";
import { FuelCost } from "./FuelCostInput";

interface FuelCostFormProps {
  currency: string;
}

function FuelCostForm({currency}: FuelCostFormProps) {
  const [cost, setCost] = useState("");

  return (
    <div className="vehicle-form-section form-group">
      <FuelCost 
        cost={cost}
        setCost={setCost}
        currency={currency}
      />
    </div>
  );
}

export default FuelCostForm;
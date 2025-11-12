"use client";

import { useState } from "react";
import { FuelCost } from "./FuelCostInput";

function FuelCostForm() {
  const [cost, setCost] = useState("");
  const [unit, setUnit] = useState("");

  return (
    <div className="vehicle-form-section form-group">
      <FuelCost 
        cost={cost}
        setCost={setCost}
      />
    </div>
  );
}

export default FuelCostForm;
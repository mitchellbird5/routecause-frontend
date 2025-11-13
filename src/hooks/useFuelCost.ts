import { useState, useEffect } from "react";

export function useFuelCost() {
  const [fuelCost, setFuelCost] = useState<string>("");
  
  useEffect(() => {
    if (fuelCost) localStorage.setItem("fuelCost", fuelCost);
  }, [fuelCost]);

  return { fuelCost, setFuelCost };
}

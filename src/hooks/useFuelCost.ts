import { useState, useEffect } from "react";

export function useFuelCost() {
  const [fuelCost, setFuelCost] = useState<string>("");

  // optional: persist to localStorage
  useEffect(() => {
    const saved = localStorage.getItem("fuelCost");
    if (saved) setFuelCost(saved);
  }, []);

  useEffect(() => {
    if (fuelCost) localStorage.setItem("fuelCost", fuelCost);
  }, [fuelCost]);

  return { fuelCost, setFuelCost };
}

// hooks/useApiRateLimit.ts
import { useState } from "react";

export function useVehicleLoading() {
  const [vehicleLoading, setVehicleLoading] = useState<boolean>(false);

  return {
    vehicleLoading,
    setVehicleLoading,
  };
}
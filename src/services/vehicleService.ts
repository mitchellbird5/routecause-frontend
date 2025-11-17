import { Vehicle } from "../types/vehicle.types";
import { ApiRateLimit } from "@/types/api.type";

export const fetchVehicles = async (
  make: string, 
  model: string, 
  year: string
): Promise<Vehicle[]> => {
  const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/vehicles?make=${make}&model=${model}&year=${year}`);

  if (res.status === 429) {
    const data = await res.json();
    const rateLimit: ApiRateLimit = {
      limitFreq: data.limitFreq,
      timeToResetMs: data.timeToResetMs,
    }
    return [{
      id: 0,
      make: "",
      model: "",
      modelYear: "",
      transmission: "",
      vehicleClass: "",
      fuelType: "",
      cylinders: 0,
      engineSize: 0,
      fuelConsumptionCity: 0,
      fuelConsumptionHwy: 0,
      fuelConsumptionComb: 0,
      co2_emissions: 0,
      rateLimit: rateLimit
    }];
  }

  if (!res.ok) {
    return [{
      id: 0,
      make: "",
      model: "",
      modelYear: "",
      transmission: "",
      vehicleClass: "",
      fuelType: "",
      cylinders: 0,
      engineSize: 0,
      fuelConsumptionCity: 0,
      fuelConsumptionHwy: 0,
      fuelConsumptionComb: 0,
      co2_emissions: 0,
    }];
  }

  return res.json();
};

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
      engineSize_L: 0,
      fuelConsumptionCity_L100km: 0,
      fuelConsumptionHwy_L100km: 0,
      fuelConsumptionComb_L100km: 0,
      CO2Emissions_gKm: 0,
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
      engineSize_L: 0,
      fuelConsumptionCity_L100km: 0,
      fuelConsumptionHwy_L100km: 0,
      fuelConsumptionComb_L100km: 0,
      CO2Emissions_gKm: 0,
    }];
  }

  return res.json();
};

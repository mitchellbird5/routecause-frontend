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
      model_year: "",
      transmission: "",
      vehicle_class: "",
      fuel_type: "",
      cylinders: 0,
      engine_size: 0,
      fuel_consumption_city: 0,
      fuel_consumption_hwy: 0,
      fuel_consumption_comb: 0,
      co2_emissions: 0,
      rateLimit: rateLimit
    }];
  }

  if (!res.ok) {
    return [{
      id: 0,
      make: "",
      model: "",
      model_year: "",
      transmission: "",
      vehicle_class: "",
      fuel_type: "",
      cylinders: 0,
      engine_size: 0,
      fuel_consumption_city: 0,
      fuel_consumption_hwy: 0,
      fuel_consumption_comb: 0,
      co2_emissions: 0,
    }];
  }

  return res.json();
};

import { ApiRateLimit } from "./error.types";

export interface Vehicle {
  id: number,
  make: string,
  model: string,
  modelYear: string,
  transmission: string,
  vehicleClass: string,
  fuelType: string;
  cylinders: number;
  engineSize_L: number;
  fuelConsumptionCity_L100km: number;
  fuelConsumptionHwy_L100km: number;
  fuelConsumptionComb_L100km: number;
  CO2Emissions_gKm: number;
  rateLimit?: ApiRateLimit
}

export interface VehicleFormProps {
  onVehicleSelect?: (vehicle: Vehicle | undefined) => void;
}
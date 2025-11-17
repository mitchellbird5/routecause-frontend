import { ApiRateLimit } from "./api.type";

export interface Vehicle {
  id: number,
  make: string,
  model: string,
  modelYear: string,
  transmission: string,
  vehicleClass: string,
  fuelType: string;
  cylinders: number;
  engineSize: number;
  fuelConsumptionCity: number;
  fuelConsumptionHwy: number;
  fuelConsumptionComb: number;
  co2_emissions: number;
  rateLimit?: ApiRateLimit
}

export interface VehicleFormProps {
  onVehicleSelect?: (vehicle: Vehicle | undefined) => void;
}
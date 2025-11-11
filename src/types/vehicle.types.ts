import { ApiRateLimit } from "./api.type";

export interface Vehicle {
  id: number,
  make: string,
  model: string,
  model_year: string,
  transmission: string,
  vehicle_class: string,
  fuel_type: string;
  cylinders: number;
  engine_size: number;
  fuel_consumption_city: number;
  fuel_consumption_hwy: number;
  fuel_consumption_comb: number;
  co2_emissions: number;
  rateLimit?: ApiRateLimit
}

export interface VehicleFormProps {
  onVehicleSelect?: (vehicle: Vehicle | undefined) => void;
}
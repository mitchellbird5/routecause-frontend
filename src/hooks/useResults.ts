import { TripResult } from "@/types/trip.types";
import { Result } from "@/types/result.type";
import { Vehicle } from "@/types/vehicle.types";

export function useResults(
  tripResult: TripResult | null,
  vehicles: Vehicle[],
  fuelCost: number
): Result[]{
  if (!tripResult) return [];
  return vehicles.map((v, index) => ({
    id: index,
    make: v.make,
    model: v.model,
    modelYear: v.modelYear,
    transmission: v.transmission,
    vehicleClass: v.vehicleClass,
    fuelType: v.fuelType,
    cylinders: v.cylinders,
    engineSize: v.engineSize,
    co2_kg: v.co2_emissions * tripResult?.distance_km,
    fuelUsedL: v.fuelConsumptionComb * tripResult.distance_km,
    fuelCost: v.fuelConsumptionComb * tripResult.distance_km * fuelCost
  }));
};
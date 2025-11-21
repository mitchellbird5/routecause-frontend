import { TripResult } from "@/types/trip.types";
import { Result } from "@/types/result.types";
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
    engineSize_L: v.engineSize_L,
    co2_kg: v.CO2Emissions_gKm * tripResult?.distance_km / 1000,
    fuelUsedL: v.fuelConsumptionComb_L100km * tripResult.distance_km / 100,
    fuelCost: v.fuelConsumptionComb_L100km * tripResult.distance_km * fuelCost / 100
  }));
};
export interface Result {
  id: number,
  make: string,
  model: string,
  modelYear: string,
  transmission: string,
  vehicleClass: string,
  fuelType: string;
  cylinders: number;
  engineSize: number;
  co2_kg: number;
  fuelUsedL: number;
  fuelCost: number;
}
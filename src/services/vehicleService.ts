import { Vehicle } from "../types/vehicle.types";

export const fetchVehicles = async (
  make: string, 
  model: string, 
  year: string
): Promise<Vehicle[]> => {
  const res = await fetch(`/api/vehicles?make=${make}&model=${model}&year=${year}`);

  if (!res.ok) {
    throw new Error(`Failed to fetch vehicles: ${res.statusText}`);
  }

  return res.json();
};

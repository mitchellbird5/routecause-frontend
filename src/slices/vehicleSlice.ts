import { Vehicle } from "@/types/vehicle.types";

export interface VehicleSlice {
  selectedVehicle?: Vehicle;
  setSelectedVehicle: (vehicle?: Vehicle) => void;
}

export const createVehicleSlice = (set: any): VehicleSlice => ({
  selectedVehicle: undefined,
  setSelectedVehicle: (vehicle?: Vehicle) => set({ selectedVehicle: vehicle }),
});
